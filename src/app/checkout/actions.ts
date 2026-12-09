'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { isRateLimited } from '@/lib/ratelimit'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { MercadoPagoConfig, Preference } from 'mercadopago'
import { DEPARTMENTS, getShippingCost } from '@/lib/shipping'
import { randomBytes } from 'node:crypto'
import { CHECKOUT_POLICY_VERSION } from '@/lib/legal'
import { createClient } from '@/lib/supabase/server'
import municipios from '@/lib/colombiaMunicipios.json'
import { getMemberBenefit } from '@/lib/memberBenefit'

const MP_ACCESS_TOKEN = process.env.MERCADO_PAGO_ACCESS_TOKEN ?? ''

export async function createOrder(formData: FormData) {
  // Origen del pedido: dentro de Balaria el flujo (errores y regreso de Mercado Pago) debe volver a Balaria
  const fromWellness = formData.get('origin') === 'wellness'
  const back = fromWellness ? '/wellness/compra' : '/checkout'
  const fromParam = fromWellness ? '&from=wellness' : ''
  if (formData.get('legal_consent') !== 'on') {
    redirect(back + '?error=Debes autorizar el tratamiento de datos y aceptar las condiciones de compra')
  }
  // ── A-01: Rate limiting — máx. 5 intentos/min por IP ────────────────
  const headersList = await headers()
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anonymous'
  if (await isRateLimited('checkout', ip)) {
    redirect(back + '?error=Demasiados intentos. Espera un momento e intenta de nuevo.')
  }

  const db = createAdminClient()

  const email = (formData.get('email') as string).trim().toLowerCase()
  const auth = await createClient()
  const { data: { user } } = await auth.auth.getUser()
  const benefit = await getMemberBenefit()
  const memberPercent = benefit.enabled && user?.email?.toLowerCase() === email ? benefit.percent : 0
  const memberPrice = (price: number) => Math.round(price * (1 - memberPercent / 100))
  const nombre_completo = (formData.get('nombre_completo') as string).trim()
  const cedula = (formData.get('cedula') as string).trim()
  const telefono = (formData.get('telefono') as string).trim()
  const direccion = (formData.get('direccion') as string).trim()
  const ciudad = (formData.get('ciudad') as string).trim()
  const departamento = (formData.get('departamento') as string).trim()

  const selectedDepartment = DEPARTMENTS.find((dept) => dept.name === departamento)
  if (!selectedDepartment) {
    redirect(back + '?error=Selecciona un departamento valido')
  }

  const listaMunicipios = (municipios as Record<string, string[]>)[departamento] ?? []
  if (listaMunicipios.length && !listaMunicipios.includes(ciudad)) {
    redirect(back + '?error=Selecciona un municipio válido de la lista')
  }

  const { zone, cost: shipping_cost } = getShippingCost(departamento)
  if (zone === 'no_coverage') {
    redirect(back + '?error=Aun no tenemos cobertura para este departamento. Escribenos por WhatsApp para ayudarte.')
  }

  // ── C-03: Parsear y validar cartItems con try-catch ──────────────────
  const cartItemsRaw = formData.get('cartItems') as string
  let cartItems: { id: string; name: string; quantity: number }[]
  try {
    const parsed = JSON.parse(cartItemsRaw)
    if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('empty cart')
    cartItems = parsed
  } catch {
    redirect(back + '?error=El carrito es inválido, recarga la página')
  }

  // ── C-03: Validar que quantity sea un entero positivo ────────────────
  for (const item of cartItems) {
    const qty = parseInt(String(item.quantity), 10)
    if (!qty || qty < 1 || qty > 99) {
      redirect(back + '?error=Cantidad inválida en uno de los productos')
    }
    item.quantity = qty // sanitizado
  }

  const productIds = cartItems.map((i) => i.id)
  const { data: dbProducts, error: fetchError } = await db
    .from('products')
    .select('id, name, price, stock, status')
    .in('id', productIds)

  if (fetchError || !dbProducts) {
    redirect(back + '?error=No se pudieron verificar los productos')
  }

  const productMap = new Map(dbProducts.map((p) => [p.id, p]))

  for (const item of cartItems) {
    const p = productMap.get(item.id)
    if (!p || p.status !== 'active') {
      redirect(back + '?error=Uno o más productos no están disponibles')
    }
    if (p.stock < item.quantity) {
      redirect(back + '?error=Stock insuficiente para ' + p.name)
    }
  }

  const subtotal = cartItems.reduce((acc, item) => {
    const p = productMap.get(item.id)!
    return acc + memberPrice(p.price) * item.quantity
  }, 0)

  // ── C-03: Validar que el total sea positivo ──────────────────────────
  if (subtotal <= 0) {
    redirect(back + '?error=Total inválido')
  }

  const total = subtotal + shipping_cost
  const order_number = 'NAT-' + randomBytes(6).toString('hex').toUpperCase()
  const return_token = randomBytes(32).toString('hex')

  if (!MP_ACCESS_TOKEN) redirect(back + '?error=El pago no está disponible en este momento')

  const { data: order, error: orderError } = await db
    .from('orders')
    .insert({
      order_number,
      return_token,
      customer_email: email,
      shipping_address: { nombre_completo, cedula, telefono, direccion, ciudad, departamento },
      subtotal,
      shipping_cost,
      total,
      payment_status: 'pending',
      order_status: 'pending',
      consent_accepted_at: new Date().toISOString(),
      consent_policy_version: CHECKOUT_POLICY_VERSION,
    })
    .select('id')
    .single()

  if (orderError || !order) {
    if (orderError?.code === 'PGRST204' || orderError?.code === '42703') {
      console.error('[checkout] Falta la migración de return_token; checkout bloqueado')
    } else {
      console.error('[checkout] Error al crear la orden:', orderError?.code)
    }
    redirect(back + '?error=No se pudo generar la orden')
  }

  const orderItemsData = cartItems.map((item) => {
    const p = productMap.get(item.id)!
    return {
      order_id: order.id,
      product_id: item.id,
      product_name: p.name,
      price: memberPrice(p.price),
      quantity: item.quantity,
    }
  })

  const { error: itemsError } = await db.from('order_items').insert(orderItemsData)
  if (itemsError) {
    console.error('[checkout] Error insertando order_items:', itemsError)
    await db.from('orders').update({ notes: 'ERROR:order_items_failed' }).eq('id', order.id)
    redirect(back + '?error=Error al registrar los productos. Contáctanos con tu número de orden: ' + order_number)
  }

  // ── Flujo con MercadoPago ────────────────────────────────────────────
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.natuaroma.shop'
  const mpClient = new MercadoPagoConfig({ accessToken: MP_ACCESS_TOKEN })
  const preferenceClient = new Preference(mpClient)

  const mpItems = cartItems.map((item) => {
    const p = productMap.get(item.id)!
    return {
      id: item.id,
      title: p.name,
      quantity: item.quantity,
      unit_price: memberPrice(p.price),
      currency_id: 'COP',
    }
  })

  if (shipping_cost > 0) {
    mpItems.push({
      id: 'envio',
      title: 'Envío a ' + departamento,
      quantity: 1,
      unit_price: shipping_cost,
      currency_id: 'COP',
    })
  }

  const { id: preferenceId } = await preferenceClient.create({
    body: {
      items: mpItems,
      payer: { email },
      external_reference: order.id,
      back_urls: {
        success: baseUrl + '/checkout/success?token=' + return_token,
        failure: baseUrl + '/checkout/failure?order=' + order_number + '&token=' + return_token + fromParam,
        pending: baseUrl + '/checkout/pending?order=' + order_number + '&token=' + return_token + fromParam,
      },
      auto_return: 'approved',
      notification_url: baseUrl + '/api/webhooks/mercadopago',
      metadata: { order_id: order.id, order_number },
    },
  })

  await db
    .from('orders')
    .update({ notes: 'mp_preference:' + preferenceId })
    .eq('id', order.id)

  redirect('https://www.mercadopago.com.co/checkout/v1/redirect?pref_id=' + preferenceId)
}

'use client'

import Link from 'next/link'
import { useCartStore } from '@/lib/store/cartStore'
import { createOrder } from './actions'
import { ArrowLeft, ShieldCheck, Leaf, Package, MapPin, AlertTriangle, Recycle, MapPinned, LockKeyhole } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { DEPARTMENTS, getShippingCost } from '@/lib/shipping'
import { getProductImage, PRODUCT_PLACEHOLDER } from '@/lib/productImages'
import { usePathname } from 'next/navigation'
import { EmptyBagParticles } from '@/components/EmptyBagParticles'
import municipios from '@/lib/colombiaMunicipios.json'


const inputClass = "w-full min-h-11 bg-transparent border-b-2 border-outline focus:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary py-3 font-body text-on-surface placeholder:text-on-surface-variant transition-colors duration-200"
const labelClass = "block font-body text-sm font-medium text-on-surface-variant mb-1"

function resolveSummaryThumb(imageUrl: string | undefined, name: string): string {
  const fromLocal = getProductImage(imageUrl ? [imageUrl] : null, name)
  if (fromLocal !== PRODUCT_PLACEHOLDER) return fromLocal
  if (imageUrl && (imageUrl.startsWith('https://') || imageUrl.startsWith('/'))) return imageUrl
  return PRODUCT_PLACEHOLDER
}

export function CheckoutView({ initialEmail = '', initialName = '' }: { initialEmail?: string; initialName?: string }) {
  const withinWellness = usePathname().startsWith('/wellness')
  const catalogHref = withinWellness ? '/wellness/catalogo' : '/tienda'
  const { items, cartTotal, clearCart } = useCartStore()
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false)
  const search = useSyncExternalStore(() => () => {}, () => window.location.search, () => '')
  const errorMessage = new URLSearchParams(search).get('error')
  const [departamento, setDepartamento] = useState('')
  const [ciudad, setCiudad] = useState('')
  const listaMunicipios = (municipios as Record<string, string[]>)[departamento] ?? []
  const [email, setEmail] = useState(initialEmail)
  const [fullName, setFullName] = useState(initialName)
  const emailTouched = useRef(false)
  const nameTouched = useRef(false)

  useEffect(() => {
    if (!emailTouched.current && initialEmail) setEmail(initialEmail)
  }, [initialEmail])

  useEffect(() => {
    if (!nameTouched.current && initialName) setFullName(initialName)
  }, [initialName])

  const { zone: shippingZone, cost: shippingCost } = departamento ? getShippingCost(departamento) : { zone: null, cost: 0 }

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="storefront nat-checkout-empty store-hero relative min-h-[70vh] overflow-hidden flex flex-col items-center justify-center px-6 text-center space-y-6">
        <EmptyBagParticles />
        <div className="relative z-10 w-24 h-24 rounded-full border border-[#a9c19f] bg-[#294432] flex items-center justify-center">
          <Package size={36} className="text-[#e5edda]" />
        </div>
        <div className="relative z-10">
          <h1 className="font-display text-4xl italic text-white mb-2">Tu bolsa está vacía</h1>
          <p className="font-body text-[#e0e9da]">Agrega productos para continuar con el pago.</p>
        </div>
        <Link href={catalogHref} className="store-button relative z-10 inline-block bg-[#dce5be] text-[#18301d] px-8 py-3 font-body text-sm font-semibold ambient-shadow">
          {withinWellness ? 'Explorar catálogo' : 'Explorar la tienda'}
        </Link>
      </div>
    )
  }

  const subtotal = cartTotal()
  const total = subtotal + shippingCost
  const noCoverage = shippingZone === 'no_coverage'

  const handleSubmit = async (formData: FormData) => {
    formData.append('cartItems', JSON.stringify(items))
    if (withinWellness) formData.append('origin', 'wellness')
    formData.append('shipping_cost', shippingCost.toString())
    await createOrder(formData)
    clearCart()
  }

  return (
    <main className={'storefront nat-checkout ' + (withinWellness ? 'wellness-checkout-shell' : 'min-h-screen bg-background')}>

      <div className={withinWellness ? 'mx-auto w-full py-2 lg:py-4' : 'max-w-7xl mx-auto px-6 md:px-16 py-12 lg:py-20'}>
        <Link href={catalogHref} className="inline-flex items-center gap-2 font-body text-sm text-on-surface-variant hover:text-primary transition-colors mb-6 lg:mb-8">
          <ArrowLeft size={16} /> Seguir explorando
        </Link>

        <div className={withinWellness ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)] gap-8 lg:gap-10 items-start' : 'grid grid-cols-1 lg:grid-cols-[1.1fr_.9fr] gap-10 lg:gap-20'}>
          {/* Formulario */}
          <div className="space-y-8">
            <div>
              <p className="nat-eyebrow">Bolsa / Envío / Pago</p><h1 className={withinWellness ? 'font-display text-4xl md:text-5xl text-primary leading-tight' : 'font-display text-5xl md:text-6xl text-primary leading-tight'}>Ya casi llega <em>a tu puerta.</em></h1><p className="mt-4 text-on-surface-variant">Completa tus datos de entrega. Verás el valor exacto del envío y el total final antes de pasar a Mercado Pago.</p>
            </div>

            {errorMessage && <p role="alert" className="rounded-xl border border-error/30 bg-error-container p-4 text-sm text-on-error-container">{errorMessage}</p>}

            <form action={handleSubmit} className="space-y-8">
              {/* Datos de contacto */}
              <div className="space-y-4">
                <h2 className="font-display text-xl text-primary border-b border-outline-variant pb-3">Tus datos</h2>
                <div>
                  <label htmlFor="email" className={labelClass}>Correo Electrónico</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    value={email}
                    onChange={e => { emailTouched.current = true; setEmail(e.target.value) }}
                    placeholder="tu@correo.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Información de envío */}
              <div className="space-y-5">
                <h2 className="font-display text-xl text-primary border-b border-outline-variant pb-3">Dirección de envío</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="nombre_completo" className={labelClass}>Nombre Completo</label>
                    <input
                      type="text"
                      id="nombre_completo"
                      name="nombre_completo"
                      required
                      value={fullName}
                      onChange={e => { nameTouched.current = true; setFullName(e.target.value) }}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="cedula" className={labelClass}>Cédula</label>
                    <input type="text" id="cedula" name="cedula" required className={inputClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="telefono" className={labelClass}>Teléfono Móvil</label>
                    <input type="tel" id="telefono" name="telefono" required placeholder="+57 300 000 0000" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="departamento" className={labelClass}>Departamento</label>
                    <select
                      id="departamento"
                      name="departamento"
                      required
                      value={departamento}
                      onChange={e => { setDepartamento(e.target.value); setCiudad('') }}
                      className="w-full min-h-11 bg-transparent border-b-2 border-outline focus:border-primary py-3 font-body text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-200"
                    >
                      <option value="">Selecciona tu departamento</option>
                      {DEPARTMENTS.map(d => (
                        <option key={d.name} value={d.name}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="ciudad" className={labelClass}>Ciudad / Municipio</label>
                  <select
                    id="ciudad"
                    name="ciudad"
                    required
                    value={ciudad}
                    onChange={e => setCiudad(e.target.value)}
                    disabled={!departamento}
                    className="w-full min-h-11 bg-transparent border-b-2 border-outline focus:border-primary py-3 font-body text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-200 disabled:opacity-60"
                  >
                    <option value="">{departamento ? 'Selecciona tu municipio' : 'Primero elige tu departamento'}</option>
                    {listaMunicipios.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="direccion" className={labelClass}>Dirección Completa</label>
                  <input type="text" id="direccion" name="direccion" required placeholder="Calle, número, barrio, referencias..." className={inputClass} />
                </div>

                {/* Aviso sin cobertura */}
                {noCoverage && (
                  <div className="flex items-start gap-3 p-4 rounded-xl bg-secondary-fixed/20 border border-secondary-fixed/40">
                    <AlertTriangle size={18} className="text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-body text-sm font-semibold text-primary">Próximamente en tu región</p>
                      <p className="font-body text-xs text-on-surface-variant mt-1">
                        Estamos trabajando para llevar Natuaroma a cada rincón de Colombia. Por ahora no tenemos cobertura en este departamento — escríbenos por WhatsApp y buscamos una solución juntos.
                      </p>
                    </div>
                  </div>
                )}

                {/* Info zona */}
                {shippingZone && !noCoverage && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-primary-fixed/20">
                    <MapPin size={14} className="text-primary" />
                    <p className="font-body text-xs text-primary">
                      Envío estimado: <strong>${shippingCost.toLocaleString('es-CO')} COP</strong>
                      {shippingZone === 3 ? ' · 4-8 días hábiles' : shippingZone === 2 ? ' · 2-3 días hábiles' : ' · 1-2 días hábiles'}
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-outline-variant p-5">
                <label htmlFor="legal_consent" className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-on-surface-variant">
                  <input id="legal_consent" name="legal_consent" type="checkbox" required className="mt-1.5 size-4 shrink-0 accent-primary" />
                  <span>Autorizo el tratamiento de mis datos personales para gestionar este pedido, conforme a la Ley 1581 de 2012, y acepto la <Link href={withinWellness ? '/wellness/privacidad' : '/politica-de-datos'} className="underline text-primary">política de datos</Link>{withinWellness ? '.' : <>, los <Link href="/terminos" className="underline text-primary">términos de compra</Link> y las <Link href="/envios-y-devoluciones" className="underline text-primary">condiciones de envíos y devoluciones</Link>.</>} Esta autorización es necesaria para tramitar la compra.</span>
                </label>
              </div>

              {/* Botón */}
              <div className="pt-4 space-y-4">
                <button
                  type="submit"
                  disabled={noCoverage || !departamento || !ciudad}
                  className="flex min-h-12 w-full items-center justify-center gap-3 bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary disabled:border disabled:border-outline disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:cursor-not-allowed"
                >
                  <Leaf size={16} />
                  {!departamento ? 'Elige tu departamento para continuar' : !ciudad ? 'Elige tu municipio para continuar' : `Ir a Mercado Pago — $${total.toLocaleString('es-CO')} COP`}
                </button>
                <p className="flex items-center justify-center gap-2 font-body text-xs text-on-surface-variant">
                  <ShieldCheck size={14} />
                  Serás redirigido a Mercado Pago de forma segura
                </p>
              </div>
            </form>
          </div>

          {/* Resumen */}
          <div className="space-y-6">
            <div className="organic-card-2 bg-surface-container-low p-8 ambient-shadow">
              <h2 className="font-display text-2xl italic text-primary mb-6">Resumen de tu pedido</h2>
              <div className="space-y-5 mb-8">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="w-16 h-16 p-1.5 rounded-xl bg-[#f6f3ea] border border-outline-variant/40 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img
                        src={resolveSummaryThumb(item.image_url, item.name)}
                        alt={item.name}
                        className="w-full h-full object-contain"
                        onError={event => {
                          if (!event.currentTarget.src.endsWith(PRODUCT_PLACEHOLDER)) {
                            event.currentTarget.src = PRODUCT_PLACEHOLDER
                          }
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-body font-semibold text-sm text-on-surface truncate">{item.name}</p>
                      <p className="font-body text-xs text-on-surface-variant mt-0.5">${item.price.toLocaleString('es-CO')} c/u · Cantidad: {item.quantity}</p>
                    </div>
                    <p className="font-display font-semibold text-sm text-primary flex-shrink-0">
                      ${(item.price * item.quantity).toLocaleString('es-CO')}
                    </p>
                  </div>
                ))}
              </div>
              <div className="border-t border-outline-variant pt-5 space-y-3">
                <div className="flex justify-between font-body text-sm text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>${subtotal.toLocaleString('es-CO')} COP</span>
                </div>
                <div className="flex justify-between font-body text-sm text-on-surface-variant">
                  <span>Envío</span>
                  {!departamento ? (
                    <span className="text-on-surface-variant italic text-xs">Selecciona tu departamento</span>
                  ) : noCoverage ? (
                    <span className="text-on-surface-variant italic text-xs">Sin cobertura</span>
                  ) : (
                    <span className="text-primary font-medium">${shippingCost.toLocaleString('es-CO')} COP</span>
                  )}
                </div>
                <div className="flex justify-between font-display text-xl text-primary border-t border-outline-variant pt-4">
                  <span>Total</span>
                  <span>{departamento && !noCoverage ? `$${total.toLocaleString('es-CO')} COP` : 'Pendiente de envío'}</span>
                </div>
              </div>
            </div>

            <div className="organic-card-3 bg-primary-fixed/30 p-6 space-y-3">
              {[
                { icon: Leaf, text: 'Productos artesanales' },
                { icon: Recycle, text: 'Empaque preparado con cuidado' },
                { icon: MapPinned, text: 'Hecho en Colombia' },
                { icon: LockKeyhole, text: 'Pago seguro vía Mercado Pago' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <span className="text-primary"><Icon size={17} aria-hidden="true" /></span>
                  <p className="font-body text-xs text-on-surface-variant">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function CheckoutPage() {
  return <CheckoutView />
}

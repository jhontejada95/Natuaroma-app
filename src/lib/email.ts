import { Resend } from 'resend'
import { log, logError } from '@/lib/logger'

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL
let resend: Resend | null = null

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || !FROM_EMAIL) return null
  resend ??= new Resend(apiKey)
  return resend
}

/* ──────────────────────────────────────────────────────────
   TEMPLATE: Confirmación de Orden
   ────────────────────────────────────────────────────────── */
function orderConfirmationHtml(params: {
  orderNumber: string
  customerName: string
  items: { name: string; quantity: number; price: number }[]
  total: number
  address: string
}) {
  const { orderNumber, customerName, items, total, address } = params
  const rows = items
    .map(
      (i) => `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #e5e2dd;font-family:'Georgia',serif;color:#1c1c19;">${i.name}</td>
        <td style="padding:12px 0;border-bottom:1px solid #e5e2dd;text-align:center;color:#434842;font-size:14px;">${i.quantity}</td>
        <td style="padding:12px 0;border-bottom:1px solid #e5e2dd;text-align:right;color:#1c1c19;font-weight:600;">$${(i.price * i.quantity).toLocaleString('es-CO')}</td>
      </tr>`
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Confirmación de Orden</title></head>
<body style="margin:0;padding:0;background:#fcf9f4;font-family:'Be Vietnam Pro',Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#ffffff;border-radius:24px;overflow:hidden;box-shadow:0 20px 40px rgba(56,75,59,0.08);">

    <!-- Header -->
    <div style="background:#223426;padding:48px 40px;text-align:center;">
      <p style="color:#e1c385;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px;">Natuaroma</p>
      <h1 style="color:#ffffff;font-family:'Georgia',serif;font-size:32px;font-weight:400;margin:0;font-style:italic;">Gracias por tu compra</h1>
    </div>

    <!-- Body -->
    <div style="padding:40px;">
      <p style="color:#1c1c19;font-size:16px;line-height:1.6;margin:0 0 8px;">Hola <strong>${customerName}</strong>,</p>
      <p style="color:#434842;font-size:15px;line-height:1.6;margin:0 0 32px;">Tu orden ha sido recibida y está siendo procesada con cuidado. Pronto recibirás una notificación cuando tu pedido esté en camino.</p>

      <!-- Order number -->
      <div style="background:#f0ede9;border-radius:16px;padding:20px;text-align:center;margin-bottom:32px;">
        <p style="color:#434842;font-size:12px;letter-spacing:3px;text-transform:uppercase;margin:0 0 8px;">Número de Orden</p>
        <p style="color:#223426;font-family:'Georgia',serif;font-size:28px;font-weight:600;margin:0;letter-spacing:2px;">${orderNumber}</p>
      </div>

      <!-- Products -->
      <h2 style="color:#223426;font-family:'Georgia',serif;font-size:20px;font-weight:400;margin:0 0 16px;border-bottom:2px solid #e5e2dd;padding-bottom:12px;">Tu Ritual</h2>
      <table style="width:100%;border-collapse:collapse;">
        <thead>
          <tr>
            <th style="text-align:left;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#737872;padding-bottom:12px;">Producto</th>
            <th style="text-align:center;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#737872;padding-bottom:12px;">Cant.</th>
            <th style="text-align:right;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#737872;padding-bottom:12px;">Precio</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding-top:16px;font-family:'Georgia',serif;font-size:18px;color:#223426;font-weight:600;">Total</td>
            <td style="padding-top:16px;text-align:right;font-family:'Georgia',serif;font-size:20px;color:#223426;font-weight:700;">$${total.toLocaleString('es-CO')} COP</td>
          </tr>
        </tfoot>
      </table>

      <!-- Address -->
      <div style="margin-top:32px;background:#f6f3ee;border-radius:16px;padding:20px;">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#737872;margin:0 0 8px;">Enviar a</p>
        <p style="color:#1c1c19;font-size:15px;line-height:1.6;margin:0;">${address}</p>
      </div>

      <p style="color:#434842;font-size:14px;line-height:1.6;margin:32px 0 0;">Si tienes alguna pregunta sobre tu pedido, responde a este correo o escríbenos al WhatsApp.</p>
    </div>

    <!-- Footer -->
    <div style="background:#f0ede9;padding:32px 40px;text-align:center;">
      <p style="color:#223426;font-family:'Georgia',serif;font-size:18px;font-style:italic;margin:0 0 8px;">Natuaroma</p>
      <p style="color:#737872;font-size:12px;margin:0;">Bienestar artesanal · Hecho en Colombia</p>
    </div>
  </div>
</body>
</html>`
}

/* ──────────────────────────────────────────────────────────
   TEMPLATE: Código Early Access Wellness
   ────────────────────────────────────────────────────────── */
function wellnessCodeHtml(params: { customerName: string; code: string; activationUrl: string }) {
  const { customerName, code, activationUrl } = params
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Tu Acceso Wellness</title></head>
<body style="margin:0;padding:0;background:#fcf9f4;font-family:'Be Vietnam Pro',Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#223426;border-radius:24px;overflow:hidden;box-shadow:0 20px 40px rgba(34,52,38,0.25);">

    <!-- Header -->
    <div style="padding:56px 40px 40px;text-align:center;">
      <p style="color:#e1c385;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px;">Balaria</p>
      <h1 style="color:#ffffff;font-family:'Georgia',serif;font-size:34px;font-weight:400;margin:0;font-style:italic;line-height:1.2;">Tu Santuario<br>Digital te espera</h1>
    </div>

    <!-- Body -->
    <div style="background:#fcf9f4;margin:0 24px 24px;border-radius:20px;padding:36px;">
      <p style="color:#1c1c19;font-size:16px;line-height:1.6;margin:0 0 16px;">Hola <strong>${customerName}</strong>,</p>
      <p style="color:#434842;font-size:15px;line-height:1.6;margin:0 0 28px;">Como cliente Natuaroma tienes acceso a Balaria. Explora pausas guiadas, hábitos cotidianos y guías de aromas.</p>

      <!-- Code -->
      <div style="background:#223426;border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
        <p style="color:#e1c385;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 12px;">Tu Código Early Access</p>
        <p style="color:#ffffff;font-family:'Courier New',monospace;font-size:28px;letter-spacing:4px;font-weight:700;margin:0;word-break:break-all;line-height:1.3;">${code}</p>
      </div>

      <!-- CTA -->
      <div style="text-align:center;margin-bottom:28px;">
        <a href="${activationUrl}" style="display:inline-block;background:#e1c385;color:#251a00;text-decoration:none;padding:16px 36px;border-radius:9999px;font-size:13px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Activar Acceso Ahora</a>
      </div>

      <div style="background:#f0ede9;border-radius:12px;padding:16px;margin-bottom:0;">
        <p style="color:#434842;font-size:13px;line-height:1.6;margin:0;">
          <strong>Cómo activar:</strong> Haz clic en el botón o ingresa a <a href="${activationUrl}" style="color:#223426;">${activationUrl.split('?')[0]}</a>, ingresa tu código y correo. El acceso dura 1 año.
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="padding:24px 40px 36px;text-align:center;">
      <p style="color:#b6ccb7;font-family:'Georgia',serif;font-size:16px;font-style:italic;margin:0 0 6px;">Natuaroma</p>
      <p style="color:#506352;font-size:12px;margin:0;">Bienestar artesanal · Hecho en Colombia</p>
    </div>
  </div>
</body>
</html>`
}

/* ──────────────────────────────────────────────────────────
   FUNCIONES PÚBLICAS
   ────────────────────────────────────────────────────────── */

export async function sendOrderConfirmation(params: {
  to: string
  orderNumber: string
  customerName: string
  items: { name: string; quantity: number; price: number }[]
  total: number
  address: string
}) {
  const resendClient = getResendClient()
  if (!resendClient || !FROM_EMAIL) {
    log('[email] RESEND_API_KEY no configurado, omitiendo email de confirmación')
    return
  }
  try {
    await resendClient.emails.send({
      from: FROM_EMAIL,
      to: params.to,
      subject: `Orden ${params.orderNumber} confirmada — Natuaroma`,
      html: orderConfirmationHtml(params),
    })
    log('[email] Confirmación de orden enviada')
  } catch (err) {
    logError('[email] Error enviando confirmación de orden', err)
  }
}

export async function sendWellnessCode(params: {
  to: string
  customerName: string
  code: string
}) {
  const resendClient = getResendClient()
  if (!resendClient || !FROM_EMAIL) {
    log('[email] RESEND_API_KEY no configurado, omitiendo email wellness')
    return
  }
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://natuaroma-app.vercel.app'
  const activationUrl = `${baseUrl}/wellness/activar?code=${params.code}`
  try {
    await resendClient.emails.send({
      from: FROM_EMAIL,
      to: params.to,
      subject: `Tu acceso a Balaria está listo — ${params.code}`,
      html: wellnessCodeHtml({ ...params, activationUrl }),
    })
    log('[email] Código wellness enviado')
  } catch (err) {
    logError('[email] Error enviando código wellness', err)
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface BalariaReadableData {
  fullName: string
  accountEmail: string
  createdAt: string
  ownedProducts: string[]
  dailyRecords: Array<{
    recorded_on: string
    mood?: string | null
    rest?: string | null
    journal?: string | null
    habit_completed?: boolean
  }>
}

function balariaDataRequestHtml(data: BalariaReadableData): string {
  const productsHtml = data.ownedProducts.length
    ? `<ul style="margin:8px 0 0;padding-left:20px;color:#2b3f33;line-height:1.6;">${data.ownedProducts
        .map((name) => `<li>${escapeHtml(name)}</li>`)
        .join('')}</ul>`
    : '<p style="margin:6px 0 0;color:#5a6e61;font-size:14px;">Sin productos registrados todavía.</p>'

  const recordsHtml = data.dailyRecords.length
    ? `<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px;color:#2b3f33;">
        <thead>
          <tr>
            <th style="text-align:left;padding:8px 6px;border-bottom:1px solid #d6dfd3;">Fecha</th>
            <th style="text-align:left;padding:8px 6px;border-bottom:1px solid #d6dfd3;">Ánimo</th>
            <th style="text-align:left;padding:8px 6px;border-bottom:1px solid #d6dfd3;">Descanso</th>
            <th style="text-align:left;padding:8px 6px;border-bottom:1px solid #d6dfd3;">Nota</th>
          </tr>
        </thead>
        <tbody>
          ${data.dailyRecords
            .map(
              (rec) => `<tr>
                <td style="padding:8px 6px;border-bottom:1px solid #eef2ec;white-space:nowrap;">${escapeHtml(rec.recorded_on)}</td>
                <td style="padding:8px 6px;border-bottom:1px solid #eef2ec;">${escapeHtml(rec.mood || '—')}</td>
                <td style="padding:8px 6px;border-bottom:1px solid #eef2ec;">${escapeHtml(rec.rest || '—')}</td>
                <td style="padding:8px 6px;border-bottom:1px solid #eef2ec;">${escapeHtml(rec.journal || '—')}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>`
    : '<p style="margin:6px 0 0;color:#5a6e61;font-size:14px;">Sin registros diarios guardados todavía.</p>'

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Solicitud de datos — Balaria</title></head>
<body style="margin:0;padding:0;background:#f6f3ea;font-family:Inter,Arial,sans-serif;color:#0f2d23;">
  <div style="max-width:620px;margin:32px auto;background:#fbf9f4;border-radius:24px;overflow:hidden;border:1px solid #d6dfd3;">
    <div style="background:#0f2d23;padding:36px 32px;text-align:center;">
      <p style="color:#e7d7c6;font-size:11px;letter-spacing:4px;text-transform:uppercase;margin:0 0 10px;">Balaria · Ley 1581 de 2012</p>
      <h1 style="color:#f6f3ea;font-family:Georgia,serif;font-size:26px;font-weight:400;margin:0;line-height:1.25;">Recibimos tu solicitud de datos; estos son los datos que tenemos sobre ti</h1>
    </div>
    <div style="padding:32px;">
      <p style="margin:0 0 18px;font-size:15px;line-height:1.6;color:#2b3f33;">Hola <strong>${escapeHtml(data.fullName || 'miembro de Balaria')}</strong>, aquí tienes el resumen legible de la información asociada a tu espacio en Balaria:</p>

      <div style="background:#f6f3ea;border-radius:16px;padding:18px;margin-bottom:20px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#425b4c;font-weight:600;">Tu cuenta</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Nombre:</strong> ${escapeHtml(data.fullName || 'No registrado')}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Correo:</strong> ${escapeHtml(data.accountEmail)}</p>
        <p style="margin:4px 0;font-size:14px;"><strong>Miembro desde:</strong> ${escapeHtml(data.createdAt)}</p>
      </div>

      <div style="background:#f6f3ea;border-radius:16px;padding:18px;margin-bottom:20px;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#425b4c;font-weight:600;">Productos en tu botica</p>
        ${productsHtml}
      </div>

      <div style="background:#f6f3ea;border-radius:16px;padding:18px;">
        <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#425b4c;font-weight:600;">Tus registros recientes</p>
        ${recordsHtml}
      </div>

      <p style="margin:24px 0 0;font-size:12px;line-height:1.6;color:#5a6e61;">Responsable del tratamiento: Natuaroma (Holding Natuaroma), Salento, Quindío, Colombia.</p>
    </div>
  </div>
</body>
</html>`
}

export async function sendBalariaDataRequestEmail(params: {
  to: string
  data: BalariaReadableData
}): Promise<{ sent: boolean }> {
  const resendClient = getResendClient()
  if (!resendClient || !FROM_EMAIL) {
    log('[email] RESEND_API_KEY no configurado; solicitud de datos Balaria registrada para envío posterior')
    return { sent: false }
  }
  try {
    await resendClient.emails.send({
      from: FROM_EMAIL,
      to: params.to,
      subject: 'Recibimos tu solicitud de datos — Balaria',
      html: balariaDataRequestHtml(params.data),
    })
    log('[email] Copia de datos Balaria enviada')
    return { sent: true }
  } catch (err) {
    logError('[email] Error enviando copia de datos Balaria', err)
    return { sent: false }
  }
}

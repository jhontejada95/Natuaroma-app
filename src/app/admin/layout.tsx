import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { LayoutDashboard, Package, ShoppingCart, Leaf, LogOut, ShieldCheck, Newspaper, Tag, KeyRound } from 'lucide-react'
import Link from 'next/link'
import { AdminSessionGuard } from '@/components/admin/AdminSessionGuard'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Sin usuario = solo puede ser /admin/login (el middleware bloquea todo lo demás)
  // Renderizamos solo el children sin sidebar para no causar redirect loop
  if (!user) {
    return <>{children}</>
  }

  return (
    <div className="flex h-screen bg-surface-dim font-sans text-foreground">
      <aside className="w-64 shrink-0 bg-surface border-r border-outline-variant flex flex-col overflow-y-auto">
        <div className="h-20 flex items-center px-6 border-b border-outline-variant gap-2">
          <Leaf size={18} className="text-primary" />
          <span className="font-display font-bold text-xl text-primary italic">Natuaroma</span>
          <span className="text-xs text-outline ml-1">admin</span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <a href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <LayoutDashboard size={18} /> Dashboard
          </a>
          <a href="/admin/products" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <Package size={18} /> Catálogo
          </a>
          <Link href="/admin/portada" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">Portada</Link>
          <Link href="/admin/categories" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <Tag size={18} /> Categorías
          </Link>
          <Link href="/admin/orders" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <ShoppingCart size={18} /> Pedidos
          </Link>
          <Link href="/admin/benefit" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <Leaf size={18} /> Beneficio clientes
          </Link>
          <Link href="/admin/acceso" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <ShieldCheck size={18} /> Acceso Balaria
          </Link>
          <Link href="/admin/novedades" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <Newspaper size={18} /> Novedades Balaria
          </Link>
        </nav>

        <div className="p-4 border-t border-outline-variant space-y-3">
          <div className="px-4" title={user.email ?? ''}>
            <p className="text-[11px] uppercase tracking-wide text-outline">Sesión iniciada como</p>
            <p className="truncate text-sm font-medium text-primary">{user.email ?? 'Administrador'}</p>
          </div>
          <Link href="/admin/cuenta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-colors font-medium text-sm">
            <KeyRound size={18} /> Mi cuenta · Contraseña
          </Link>
          <form action="/auth/signout" method="POST">
            <button type="submit" className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-error hover:bg-error-container transition-colors font-medium text-left text-sm">
              <LogOut size={18} /> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-background">
        <div className="sticky top-0 z-30 flex items-center justify-end gap-3 border-b border-outline-variant bg-background/90 px-6 py-2 text-sm backdrop-blur">
          <span className="text-on-surface-variant">Administrador: <strong className="text-primary">{user.email ?? 'sin correo'}</strong></span>
          <Link href="/admin/cuenta" className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 font-medium text-primary hover:bg-surface-container transition-colors">
            <KeyRound size={14} /> Cambiar contraseña
          </Link>
          <form action="/auth/signout" method="POST">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 font-medium text-error hover:bg-error-container transition-colors">
              <LogOut size={14} /> Cerrar sesión
            </button>
          </form>
        </div>
        {children}
      </main>
      <AdminSessionGuard />
    </div>
  )
}

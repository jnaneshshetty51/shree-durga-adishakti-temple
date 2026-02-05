import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { authOptions } from '@/lib/auth'
import AdminSidebar from '@/components/admin/AdminSidebar'

function isAdminSubdomain(hostname: string): boolean {
  if (hostname.includes('localhost')) {
    return hostname.startsWith('admin.localhost') || hostname.includes('admin')
  }
  return hostname === 'admin.shreedurgaadishakthi.in' || hostname.startsWith('admin.')
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)
  const headersList = await headers()
  const hostname = headersList.get('host') || ''
  const isAdminDomain = isAdminSubdomain(hostname)

  if (!session || session.user.role !== 'admin') {
    // Use clean URL on admin subdomain, /admin/login on main domain
    redirect(isAdminDomain ? '/login' : '/admin/login')
  }

  return (
    <div className="min-h-screen bg-temple-off-white">
      <div className="flex">
        <AdminSidebar />
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}


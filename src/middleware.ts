import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

// Check if the request is coming from admin subdomain
function isAdminSubdomain(hostname: string): boolean {
  // In development, check for localhost with port or admin.localhost
  if (hostname.includes('localhost')) {
    return hostname.startsWith('admin.localhost') || hostname.includes('admin')
  }
  // In production, check for admin subdomain
  return hostname === 'admin.shreedurgaadishakthi.in' || hostname.startsWith('admin.')
}

export default withAuth(
  function middleware(req) {
    const hostname = req.headers.get('host') || ''
    const isAdminDomain = isAdminSubdomain(hostname)
    const pathname = req.nextUrl.pathname

    // If on main domain, redirect admin routes to admin subdomain
    if (!isAdminDomain && pathname.startsWith('/admin')) {
      const adminDomain = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://admin.shreedurgaadishakthi.in'
      const newUrl = new URL(pathname.replace('/admin', '') || '/dashboard', adminDomain)
      return NextResponse.redirect(newUrl)
    }

    // If on admin subdomain, redirect root to dashboard
    // Note: The rewrite in next.config.mjs will handle /dashboard -> /admin/dashboard
    if (isAdminDomain && pathname === '/') {
      const token = req.nextauth.token
      if (token?.role === 'admin') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      } else {
        return NextResponse.redirect(new URL('/login', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const hostname = req.headers.get('host') || ''
        const isAdminDomain = isAdminSubdomain(hostname)
        const pathname = req.nextUrl.pathname

        // Allow access to login page without authentication
        if (pathname === '/admin/login' || pathname === '/login') {
          return true
        }

        // On admin subdomain, require admin role for all routes except login, API, and public assets
        // The rewrite will convert root paths to /admin paths, but middleware sees original paths
        if (isAdminDomain && !pathname.startsWith('/api') && pathname !== '/login' && pathname !== '/') {
          return token?.role === 'admin'
        }

        // On main domain, block admin routes (they should use subdomain)
        if (!isAdminDomain && pathname.startsWith('/admin')) {
          return false
        }

        return true
      },
    },
  }
)

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Check if the current environment is the admin subdomain
 * Works both on client and server side
 */
export function isAdminSubdomain(hostname?: string): boolean {
  if (typeof window !== 'undefined') {
    hostname = hostname || window.location.hostname
  }
  
  if (!hostname) return false
  
  if (hostname.includes('localhost')) {
    return hostname.startsWith('admin.localhost') || hostname.includes('admin')
  }
  return hostname === 'admin.shreedurgaadishakthi.in' || hostname.startsWith('admin.')
}

/**
 * Get the correct admin path based on whether we're on the admin subdomain
 * On admin subdomain: returns clean paths like '/dashboard'
 * On main domain: returns '/admin/dashboard'
 */
export function getAdminPath(path: string): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  
  // Check if we're on admin subdomain (client-side)
  if (typeof window !== 'undefined') {
    const isAdmin = isAdminSubdomain()
    return isAdmin ? `/${cleanPath}` : `/admin/${cleanPath}`
  }
  
  // Server-side: default to /admin/ path
  // The middleware and rewrites will handle the subdomain routing
  return `/admin/${cleanPath}`
}

/**
 * Server-side version that uses headers to detect subdomain
 * Use this in server components
 */
export function getAdminPathServer(path: string, hostname?: string): string {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  
  if (hostname && isAdminSubdomain(hostname)) {
    return `/${cleanPath}`
  }
  
  return `/admin/${cleanPath}`
}


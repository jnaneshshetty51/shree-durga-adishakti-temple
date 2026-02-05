'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  Calendar,
  Image as ImageIcon,
  DollarSign,
  Mail,
  GraduationCap,
  Settings,
  LogOut,
  Users,
  Sparkles,
  BookOpen,
  UserCircle,
  Tag,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const menuItems = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'events', label: 'Events', icon: Calendar },
  { path: 'gallery', label: 'Gallery', icon: ImageIcon },
  { path: 'deities', label: 'Deities', icon: Sparkles },
  { path: 'rituals', label: 'Rituals & Services', icon: BookOpen },
  { path: 'leadership', label: 'Leadership', icon: UserCircle },
  { path: 'donation-categories', label: 'Donation Categories', icon: Tag },
  { path: 'donations', label: 'Donations', icon: DollarSign },
  { path: 'ritual-bookings', label: 'Ritual Bookings', icon: Calendar },
  { path: 'enquiries', label: 'Contact Enquiries', icon: Mail },
  { path: 'admissions', label: 'Admissions', icon: GraduationCap },
  { path: 'users', label: 'Users', icon: Users },
  { path: 'settings', label: 'Settings', icon: Settings },
]

function isAdminSubdomain(): boolean {
  if (typeof window === 'undefined') return false
  const hostname = window.location.hostname
  if (hostname.includes('localhost')) {
    return hostname.startsWith('admin.localhost') || hostname.includes('admin')
  }
  return hostname === 'admin.shreedurgaadishakthi.in' || hostname.startsWith('admin.')
}

export default function AdminSidebar() {
  const pathname = usePathname()
  const [isAdminDomain, setIsAdminDomain] = useState(false)

  useEffect(() => {
    setIsAdminDomain(isAdminSubdomain())
  }, [])

  const getHref = (path: string) => {
    return isAdminDomain ? `/${path}` : `/admin/${path}`
  }

  const getLogoutUrl = () => {
    return isAdminDomain ? '/login' : '/admin/login'
  }

  return (
    <aside className="w-64 bg-temple-maroon text-white min-h-screen fixed left-0 top-0">
      <div className="p-6 border-b border-temple-maroon-dark">
        <h1 className="text-xl font-serif font-bold">Admin Portal</h1>
        <p className="text-sm text-gray-300 mt-1">Temple Management</p>
      </div>

      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const href = getHref(item.path)
            // Check both clean URL and /admin/ URL formats for active state
            const isActive = pathname === href || 
                            pathname === `/admin/${item.path}` ||
                            pathname.startsWith(`/admin/${item.path}/`)

            return (
              <li key={item.path}>
                <Link
                  href={href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                    isActive
                      ? 'bg-temple-gold text-temple-maroon font-medium'
                      : 'text-gray-200 hover:bg-temple-maroon-dark hover:text-white'
                  )}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-temple-maroon-dark">
        <button
          onClick={() => signOut({ callbackUrl: getLogoutUrl() })}
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-200 hover:bg-temple-maroon-dark hover:text-white w-full transition-colors"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}


'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Edit, Trash2, Search, Filter, UserCircle, Image as ImageIcon, MessageSquare } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { getAdminPath } from '@/lib/utils'

interface Leader {
  id: string
  name: string
  designation: string
  role: string
  bio: string
  message: string | null
  imageUrl: string | null
  order: number
}

export default function LeadershipTable({ leadership }: { leadership: Leader[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterHasImage, setFilterHasImage] = useState<string>('all')
  const [filterRole, setFilterRole] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'order'>('order')

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this leader?')) return

    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/leadership/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to delete leader')
      }
    } catch (error) {
      alert('Error deleting leader')
    } finally {
      setDeleting(null)
    }
  }

  // Get unique roles for filter
  const uniqueRoles = useMemo(() => {
    return [...new Set(leadership.map((l) => l.role))].sort()
  }, [leadership])

  // Filter, search, and sort leadership
  const filteredLeadership = useMemo(() => {
    let filtered = leadership.filter((leader) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        leader.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        leader.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        leader.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        leader.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (leader.message &&
          leader.message.toLowerCase().includes(searchQuery.toLowerCase()))

      // Image filter
      const matchesImage =
        filterHasImage === 'all' ||
        (filterHasImage === 'yes' && leader.imageUrl !== null) ||
        (filterHasImage === 'no' && leader.imageUrl === null)

      // Role filter
      const matchesRole = filterRole === 'all' || leader.role === filterRole

      return matchesSearch && matchesImage && matchesRole
    })

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else {
        return a.order - b.order
      }
    })

    return filtered
  }, [leadership, searchQuery, filterHasImage, filterRole, sortBy])

  if (leadership.length === 0) {
    return <p className="text-gray-500 text-center py-8">No leadership profiles found</p>
  }

  return (
    <div>
      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Search leaders by name, designation, role, or bio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <ImageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterHasImage}
                onChange={(e) => setFilterHasImage(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Leaders</option>
                <option value="yes">With Images</option>
                <option value="no">Without Images</option>
              </select>
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Roles</option>
                {uniqueRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <UserCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'order')}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="order">Sort by Order</option>
                <option value="name">Sort by Name</option>
              </select>
            </div>
          </div>
        </div>
        {filteredLeadership.length !== leadership.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredLeadership.length} of {leadership.length} leaders
          </p>
        )}
      </div>

      {/* Leadership Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Image</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Designation</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Role</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Bio</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Order</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredLeadership.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  No leaders found matching your filters
                </td>
              </tr>
            ) : (
              filteredLeadership.map((leader) => (
                <tr key={leader.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    {leader.imageUrl ? (
                      <div className="w-20 h-20 relative rounded-full overflow-hidden border-2 border-temple-gold-light">
                        <Image
                          src={leader.imageUrl}
                          alt={leader.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-temple-off-white rounded-full flex items-center justify-center border-2 border-gray-200">
                        <div className="text-center">
                          <UserCircle className="text-temple-maroon mx-auto mb-1" size={24} />
                          <span className="text-temple-maroon text-xs font-serif block">
                            {leader.name.charAt(0)}
                          </span>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{leader.name}</div>
                    {leader.message && (
                      <div className="flex items-center gap-1 mt-1">
                        <MessageSquare size={12} className="text-purple-500" />
                        <span className="text-xs text-purple-600">Has message</span>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-temple-maroon/10 text-temple-maroon rounded text-sm font-medium">
                      {leader.designation}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-sm">
                      {leader.role}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm text-gray-600 line-clamp-3 max-w-md">{leader.bio}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded text-sm font-medium">
                      {leader.order}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <Link href={getAdminPath(`leadership/${leader.id}/edit`)}>
                        <Button variant="outline" size="sm" title="Edit leader">
                          <Edit size={16} />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(leader.id)}
                        disabled={deleting === leader.id}
                        title="Delete leader"
                        className="hover:bg-red-50"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}


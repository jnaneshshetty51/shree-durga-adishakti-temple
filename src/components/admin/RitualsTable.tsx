'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Edit, Trash2, Search, Filter, DollarSign, Clock, BookOpen } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { getAdminPath } from '@/lib/utils'

export interface Ritual {
  id: string
  name: string
  description: string
  suggestedDonation: number
  duration: string
  timing: string
  isActive: boolean
  order: number
}

export default function RitualsTable({ rituals }: { rituals: Ritual[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'donation' | 'order'>('order')

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this ritual?')) return

    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/rituals/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to delete ritual')
      }
    } catch (error) {
      alert('Error deleting ritual')
    } finally {
      setDeleting(null)
    }
  }

  // Filter, search, and sort rituals
  const filteredRituals = useMemo(() => {
    let filtered = rituals.filter((ritual) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        ritual.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ritual.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ritual.duration.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ritual.timing.toLowerCase().includes(searchQuery.toLowerCase())

      // Status filter
      const matchesStatus =
        filterStatus === 'all' ||
        (filterStatus === 'active' && ritual.isActive) ||
        (filterStatus === 'inactive' && !ritual.isActive)

      return matchesSearch && matchesStatus
    })

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else if (sortBy === 'donation') {
        return b.suggestedDonation - a.suggestedDonation
      } else {
        return a.order - b.order
      }
    })

    return filtered
  }, [rituals, searchQuery, filterStatus, sortBy])

  if (rituals.length === 0) {
    return <p className="text-gray-500 text-center py-8">No rituals found</p>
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
              placeholder="Search rituals by name, description, duration, or timing..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
            <div className="relative">
              <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'donation' | 'order')}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="order">Sort by Order</option>
                <option value="name">Sort by Name</option>
                <option value="donation">Sort by Donation</option>
              </select>
            </div>
          </div>
        </div>
        {filteredRituals.length !== rituals.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredRituals.length} of {rituals.length} rituals
          </p>
        )}
      </div>

      {/* Rituals Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Donation</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Duration</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Timing</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Order</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRituals.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-8 text-gray-500">
                  No rituals found matching your filters
                </td>
              </tr>
            ) : (
              filteredRituals.map((ritual) => (
                <tr key={ritual.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{ritual.name}</div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm text-gray-600 line-clamp-2 max-w-md">
                      {ritual.description}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <DollarSign size={16} className="text-green-600" />
                      <span className="font-semibold text-temple-maroon">
                        ₹{Number(ritual.suggestedDonation).toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Clock size={14} />
                      {ritual.duration}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm text-gray-600">{ritual.timing}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        ritual.isActive
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {ritual.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded text-sm font-medium">
                      {ritual.order}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <Link href={getAdminPath(`rituals/${ritual.id}/edit`)}>
                        <Button variant="outline" size="sm" title="Edit ritual">
                          <Edit size={16} />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(ritual.id)}
                        disabled={deleting === ritual.id}
                        title="Delete ritual"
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


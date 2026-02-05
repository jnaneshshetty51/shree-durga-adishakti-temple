'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Edit, Trash2, Search, Filter, Sparkles, Calendar, Image as ImageIcon } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { getAdminPath } from '@/lib/utils'

interface Deity {
  id: string
  name: string
  description: string
  festivals: string[]
  specialDays: string[]
  imageUrl: string | null
  order: number
}

export default function DeitiesTable({ deities }: { deities: Deity[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterHasImage, setFilterHasImage] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'name' | 'order'>('order')

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this deity?')) return

    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/deities/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to delete deity')
      }
    } catch (error) {
      alert('Error deleting deity')
    } finally {
      setDeleting(null)
    }
  }

  // Filter, search, and sort deities
  const filteredDeities = useMemo(() => {
    let filtered = deities.filter((deity) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        deity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deity.festivals.some((f) =>
          f.toLowerCase().includes(searchQuery.toLowerCase())
        ) ||
        deity.specialDays.some((d) =>
          d.toLowerCase().includes(searchQuery.toLowerCase())
        )

      // Image filter
      const matchesImage =
        filterHasImage === 'all' ||
        (filterHasImage === 'yes' && deity.imageUrl !== null) ||
        (filterHasImage === 'no' && deity.imageUrl === null)

      return matchesSearch && matchesImage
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
  }, [deities, searchQuery, filterHasImage, sortBy])

  if (deities.length === 0) {
    return <p className="text-gray-500 text-center py-8">No deities found</p>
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
              placeholder="Search deities by name, description, festivals, or special days..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterHasImage}
                onChange={(e) => setFilterHasImage(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Deities</option>
                <option value="yes">With Images</option>
                <option value="no">Without Images</option>
              </select>
            </div>
            <div className="relative">
              <Sparkles className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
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
        {filteredDeities.length !== deities.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredDeities.length} of {deities.length} deities
          </p>
        )}
      </div>

      {/* Deities Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Image</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Festivals</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Special Days</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Order</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDeities.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  No deities found matching your filters
                </td>
              </tr>
            ) : (
              filteredDeities.map((deity) => (
                <tr key={deity.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    {deity.imageUrl ? (
                      <div className="w-20 h-20 relative rounded-lg overflow-hidden border-2 border-temple-gold-light">
                        <Image
                          src={deity.imageUrl}
                          alt={deity.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-temple-off-white rounded-lg flex items-center justify-center border-2 border-gray-200">
                        <div className="text-center">
                          <Sparkles className="text-temple-maroon mx-auto mb-1" size={24} />
                          <span className="text-temple-maroon text-xs font-serif block">
                            {deity.name.charAt(0)}
                          </span>
                        </div>
                      </div>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{deity.name}</div>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm text-gray-600 line-clamp-3 max-w-md">
                      {deity.description}
                    </p>
                  </td>
                  <td className="py-4 px-4">
                    {deity.festivals.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {deity.festivals.slice(0, 2).map((festival, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs"
                          >
                            {festival}
                          </span>
                        ))}
                        {deity.festivals.length > 2 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            +{deity.festivals.length - 2}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">None</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    {deity.specialDays.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {deity.specialDays.slice(0, 2).map((day, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                          >
                            {day}
                          </span>
                        ))}
                        {deity.specialDays.length > 2 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            +{deity.specialDays.length - 2}
                          </span>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">None</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded text-sm font-medium">
                      {deity.order}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex gap-2">
                      <Link href={getAdminPath(`deities/${deity.id}/edit`)}>
                        <Button variant="outline" size="sm" title="Edit deity">
                          <Edit size={16} />
                        </Button>
                      </Link>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(deity.id)}
                        disabled={deleting === deity.id}
                        title="Delete deity"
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


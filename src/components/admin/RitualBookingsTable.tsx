'use client'

import { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import {
  Search,
  Filter,
  Calendar,
  Clock,
  Mail,
  Phone,
  BookOpen,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react'

interface Booking {
  id: string
  name: string
  email: string
  phone: string
  ritualId: string
  preferredDate: Date | null
  preferredTime: string | null
  specialRequests: string | null
  status: string
  createdAt: Date
}

export default function RitualBookingsTable({
  bookings,
  ritualMap,
}: {
  bookings: Booking[]
  ritualMap: Map<string, string>
}) {
  const [updating, setUpdating] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'name'>('date')

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/ritual-bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to update status')
      }
    } catch (error) {
      alert('Error updating status')
    } finally {
      setUpdating(null)
    }
  }

  // Filter, search, and sort bookings
  const filteredBookings = useMemo(() => {
    let filtered = bookings.filter((booking) => {
      // Search filter
      const ritualName = ritualMap.get(booking.ritualId) || booking.ritualId
      const matchesSearch =
        searchQuery === '' ||
        booking.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ritualName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (booking.specialRequests &&
          booking.specialRequests.toLowerCase().includes(searchQuery.toLowerCase()))

      // Status filter
      const matchesStatus = filterStatus === 'all' || booking.status === filterStatus

      return matchesSearch && matchesStatus
    })

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name)
      } else {
        // Sort by preferred date if available, otherwise by created date
        const dateA = a.preferredDate
          ? new Date(a.preferredDate).getTime()
          : new Date(a.createdAt).getTime()
        const dateB = b.preferredDate
          ? new Date(b.preferredDate).getTime()
          : new Date(b.createdAt).getTime()
        return dateB - dateA
      }
    })

    return filtered
  }, [bookings, searchQuery, filterStatus, sortBy, ritualMap])

  if (bookings.length === 0) {
    return <p className="text-gray-500 text-center py-8">No bookings found</p>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock size={12} />
      case 'confirmed':
        return <CheckCircle size={12} />
      case 'completed':
        return <CheckCircle size={12} />
      case 'cancelled':
        return <XCircle size={12} />
      default:
        return <AlertCircle size={12} />
    }
  }

  const isUpcoming = (date: Date | null) => {
    if (!date) return false
    return new Date(date) >= new Date()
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
              placeholder="Search by name, email, phone, ritual, or special requests..."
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
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'name')}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
              </select>
            </div>
          </div>
        </div>
        {filteredBookings.length !== bookings.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </p>
        )}
      </div>

      {/* Bookings Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Ritual</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Preferred Date/Time</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  No bookings found matching your filters
                </td>
              </tr>
            ) : (
              filteredBookings.map((booking) => {
                const ritualName = ritualMap.get(booking.ritualId) || booking.ritualId
                const upcoming = isUpcoming(booking.preferredDate)
                return (
                  <tr key={booking.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">{booking.name}</div>
                      {booking.specialRequests && (
                        <div className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-xs">
                          {booking.specialRequests}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                        <Mail size={12} />
                        <span className="truncate max-w-xs">{booking.email}</span>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Phone size={12} />
                        <span>{booking.phone}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <BookOpen size={14} className="text-temple-maroon" />
                        <span className="text-sm font-medium">{ritualName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {booking.preferredDate ? (
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar size={14} className="text-gray-400" />
                          <div>
                            <div className="font-medium">
                              {new Date(booking.preferredDate).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </div>
                            {booking.preferredTime && (
                              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                                <Clock size={10} />
                                {booking.preferredTime}
                              </div>
                            )}
                            {upcoming && (
                              <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                                Upcoming
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Not specified</span>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                          booking.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : booking.status === 'confirmed'
                              ? 'bg-blue-100 text-blue-700'
                              : booking.status === 'completed'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {getStatusIcon(booking.status)}
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <select
                        value={booking.status}
                        onChange={(e) => updateStatus(booking.id, e.target.value)}
                        disabled={updating === booking.id}
                        className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-temple-maroon bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}


'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Edit, Trash2, Search, Filter, Calendar, Clock } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { getAdminPath } from '@/lib/utils'

interface Event {
  id: string
  title: string
  description: string | null
  eventDate: Date
  eventTime: string | null
  eventType: string
  bannerUrl: string | null
  createdAt: Date
}

export default function EventsTable({ events }: { events: Event[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [filterDate, setFilterDate] = useState<string>('all')

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return

    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/events/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to delete event')
      }
    } catch (error) {
      alert('Error deleting event')
    } finally {
      setDeleting(null)
    }
  }

  // Filter and search events
  const filteredEvents = useMemo(() => {
    const now = new Date()
    return events.filter((event) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description &&
          event.description.toLowerCase().includes(searchQuery.toLowerCase()))

      // Type filter
      const matchesType = filterType === 'all' || event.eventType === filterType

      // Date filter
      const eventDate = new Date(event.eventDate)
      let matchesDate = true
      if (filterDate === 'upcoming') {
        matchesDate = eventDate >= now
      } else if (filterDate === 'past') {
        matchesDate = eventDate < now
      } else if (filterDate === 'this-month') {
        matchesDate =
          eventDate.getMonth() === now.getMonth() &&
          eventDate.getFullYear() === now.getFullYear()
      }

      return matchesSearch && matchesType && matchesDate
    })
  }, [events, searchQuery, filterType, filterDate])

  const eventTypes = [
    { value: 'all', label: 'All Types' },
    { value: 'festival', label: 'Festival' },
    { value: 'satsang', label: 'Satsang' },
    { value: 'special-pooja', label: 'Special Pooja' },
    { value: 'other', label: 'Other' },
  ]

  const dateFilters = [
    { value: 'all', label: 'All Dates' },
    { value: 'upcoming', label: 'Upcoming' },
    { value: 'past', label: 'Past Events' },
    { value: 'this-month', label: 'This Month' },
  ]

  if (events.length === 0) {
    return <p className="text-gray-500 text-center py-8">No events found</p>
  }

  const isEventUpcoming = (eventDate: Date) => {
    return new Date(eventDate) >= new Date()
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
              placeholder="Search events by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                options={eventTypes}
                className="pl-10 min-w-[150px]"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Select
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                options={dateFilters}
                className="pl-10 min-w-[150px]"
              />
            </div>
          </div>
        </div>
        {filteredEvents.length !== events.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredEvents.length} of {events.length} events
          </p>
        )}
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Title</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Date & Time</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-gray-500">
                  No events found matching your filters
                </td>
              </tr>
            ) : (
              filteredEvents.map((event) => {
                const upcoming = isEventUpcoming(event.eventDate)
                return (
                  <tr key={event.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">{event.title}</div>
                      {event.description && (
                        <div className="text-sm text-gray-500 truncate max-w-md mt-1">
                          {event.description}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} className="text-gray-400" />
                        <div>
                          <div className="font-medium">
                            {new Date(event.eventDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                          {event.eventTime && (
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Clock size={12} />
                              {event.eventTime}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 bg-temple-gold-light text-temple-maroon rounded-full text-sm font-medium capitalize">
                        {event.eventType.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          upcoming
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {upcoming ? 'Upcoming' : 'Past'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex gap-2">
                        <Link href={getAdminPath(`events/${event.id}/edit`)}>
                          <Button variant="outline" size="sm" title="Edit event">
                            <Edit size={16} />
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(event.id)}
                          disabled={deleting === event.id}
                          title="Delete event"
                          className="hover:bg-red-50"
                        >
                          <Trash2 size={16} className="text-red-600" />
                        </Button>
                      </div>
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


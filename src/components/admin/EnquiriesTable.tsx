'use client'

import { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import {
  Search,
  Filter,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react'

interface Enquiry {
  id: string
  name: string
  email: string
  phone?: string | null
  subject: string
  message: string
  enquiryType: string
  status: string
  createdAt: Date
}

export default function EnquiriesTable({ enquiries }: { enquiries: Enquiry[] }) {
  const [selected, setSelected] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'card' | 'table'>('card')

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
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

  // Get unique enquiry types
  const enquiryTypes = useMemo(() => {
    return [...new Set(enquiries.map((e) => e.enquiryType))].sort()
  }, [enquiries])

  // Filter, search enquiries
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((enquiry) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        enquiry.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enquiry.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (enquiry.phone &&
          enquiry.phone.toLowerCase().includes(searchQuery.toLowerCase())) ||
        enquiry.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        enquiry.message.toLowerCase().includes(searchQuery.toLowerCase())

      // Status filter
      const matchesStatus = filterStatus === 'all' || enquiry.status === filterStatus

      // Type filter
      const matchesType = filterType === 'all' || enquiry.enquiryType === filterType

      return matchesSearch && matchesStatus && matchesType
    })
  }, [enquiries, searchQuery, filterStatus, filterType])

  if (enquiries.length === 0) {
    return <p className="text-gray-500 text-center py-8">No enquiries found</p>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <AlertCircle size={12} />
      case 'read':
        return <Eye size={12} />
      case 'replied':
        return <CheckCircle size={12} />
      case 'resolved':
        return <CheckCircle size={12} />
      default:
        return <Clock size={12} />
    }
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
              placeholder="Search by name, email, phone, subject, or message..."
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
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="replied">Replied</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Types</option>
                {enquiryTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={viewMode === 'card' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('card')}
                className="rounded-none border-0"
              >
                <MessageSquare size={16} />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
                className="rounded-none border-0"
              >
                <Eye size={16} />
              </Button>
            </div>
          </div>
        </div>
        {filteredEnquiries.length !== enquiries.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredEnquiries.length} of {enquiries.length} enquiries
          </p>
        )}
      </div>

      {/* Card View */}
      {viewMode === 'card' && (
        <div className="space-y-4">
          {filteredEnquiries.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No enquiries found matching your filters
            </div>
          ) : (
            filteredEnquiries.map((enquiry) => (
              <div
                key={enquiry.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{enquiry.name}</h3>
                      <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded-full text-xs font-medium capitalize">
                        {enquiry.enquiryType.replace('-', ' ')}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                          enquiry.status === 'new'
                            ? 'bg-blue-100 text-blue-700'
                            : enquiry.status === 'replied'
                              ? 'bg-green-100 text-green-700'
                              : enquiry.status === 'resolved'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {getStatusIcon(enquiry.status)}
                        {enquiry.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                      <Mail size={12} />
                      <span>{enquiry.email}</span>
                      {enquiry.phone && (
                        <>
                          <span>•</span>
                          <Phone size={12} />
                          <span>{enquiry.phone}</span>
                        </>
                      )}
                    </div>
                    <p className="font-medium text-gray-900 mb-2">{enquiry.subject}</p>
                    {selected === enquiry.id ? (
                      <div>
                        <p className="text-sm text-gray-700 mb-3 whitespace-pre-wrap bg-gray-50 p-3 rounded">
                          {enquiry.message}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(null)}
                        >
                          <EyeOff size={14} className="mr-1" />
                          Show Less
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                          {enquiry.message}
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(enquiry.id)}
                        >
                          <Eye size={14} className="mr-1" />
                          Read More
                        </Button>
                      </>
                    )}
                  </div>
                  <div className="ml-4 flex flex-col gap-2 items-end">
                    {enquiry.status === 'new' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(enquiry.id, 'replied')}
                        disabled={updating === enquiry.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {updating === enquiry.id ? 'Updating...' : 'Mark Replied'}
                      </Button>
                    )}
                    {enquiry.status === 'read' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(enquiry.id, 'replied')}
                        disabled={updating === enquiry.id}
                      >
                        Mark Replied
                      </Button>
                    )}
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Calendar size={12} />
                      <span>
                        {new Date(enquiry.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Subject</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    No enquiries found matching your filters
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((enquiry) => (
                  <tr key={enquiry.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">{enquiry.name}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                        <Mail size={12} />
                        <span className="truncate max-w-xs">{enquiry.email}</span>
                      </div>
                      {enquiry.phone && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Phone size={12} />
                          <span>{enquiry.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-medium text-sm">{enquiry.subject}</div>
                      <button
                        onClick={() =>
                          setSelected(selected === enquiry.id ? null : enquiry.id)
                        }
                        className="text-xs text-blue-600 hover:underline mt-1"
                      >
                        {selected === enquiry.id ? 'Hide' : 'View'} message
                      </button>
                      {selected === enquiry.id && (
                        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-700 whitespace-pre-wrap">
                          {enquiry.message}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded-full text-xs font-medium capitalize">
                        {enquiry.enquiryType.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                          enquiry.status === 'new'
                            ? 'bg-blue-100 text-blue-700'
                            : enquiry.status === 'replied'
                              ? 'bg-green-100 text-green-700'
                              : enquiry.status === 'resolved'
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {getStatusIcon(enquiry.status)}
                        {enquiry.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar size={14} />
                        <span>
                          {new Date(enquiry.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {enquiry.status === 'new' && (
                        <Button
                          size="sm"
                          onClick={() => updateStatus(enquiry.id, 'replied')}
                          disabled={updating === enquiry.id}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {updating === enquiry.id ? 'Updating...' : 'Mark Replied'}
                        </Button>
                      )}
                      {enquiry.status === 'read' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateStatus(enquiry.id, 'replied')}
                          disabled={updating === enquiry.id}
                        >
                          Mark Replied
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}


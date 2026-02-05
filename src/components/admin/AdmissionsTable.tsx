'use client'

import { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import {
  Search,
  Filter,
  Mail,
  Phone,
  GraduationCap,
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  User,
  Users,
} from 'lucide-react'

interface Admission {
  id: string
  studentName: string
  parentName: string
  email: string
  phone: string
  classInterested: string
  message: string | null
  status: string
  createdAt: Date
}

export default function AdmissionsTable({ admissions }: { admissions: Admission[] }) {
  const [updating, setUpdating] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterClass, setFilterClass] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'student' | 'class'>('date')

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/admissions/${id}`, {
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

  // Get unique classes
  const uniqueClasses = useMemo(() => {
    return [...new Set(admissions.map((a) => a.classInterested))].sort()
  }, [admissions])

  // Filter, search, and sort admissions
  const filteredAdmissions = useMemo(() => {
    let filtered = admissions.filter((admission) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        admission.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        admission.parentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        admission.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        admission.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
        admission.classInterested.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (admission.message &&
          admission.message.toLowerCase().includes(searchQuery.toLowerCase()))

      // Status filter
      const matchesStatus = filterStatus === 'all' || admission.status === filterStatus

      // Class filter
      const matchesClass = filterClass === 'all' || admission.classInterested === filterClass

      return matchesSearch && matchesStatus && matchesClass
    })

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'student') {
        return a.studentName.localeCompare(b.studentName)
      } else if (sortBy === 'class') {
        return a.classInterested.localeCompare(b.classInterested)
      } else {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
    })

    return filtered
  }, [admissions, searchQuery, filterStatus, filterClass, sortBy])

  if (admissions.length === 0) {
    return <p className="text-gray-500 text-center py-8">No admission enquiries found</p>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'new':
        return <AlertCircle size={12} />
      case 'contacted':
        return <Clock size={12} />
      case 'admitted':
        return <CheckCircle size={12} />
      case 'rejected':
        return <XCircle size={12} />
      default:
        return <AlertCircle size={12} />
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
              placeholder="Search by student name, parent name, email, phone, class, or message..."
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
                <option value="contacted">Contacted</option>
                <option value="admitted">Admitted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="relative">
              <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="all">All Classes</option>
                {uniqueClasses.map((className) => (
                  <option key={className} value={className}>
                    {className}
                  </option>
                ))}
              </select>
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'student' | 'class')}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="date">Sort by Date</option>
                <option value="student">Sort by Student</option>
                <option value="class">Sort by Class</option>
              </select>
            </div>
          </div>
        </div>
        {filteredAdmissions.length !== admissions.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredAdmissions.length} of {admissions.length} enquiries
          </p>
        )}
      </div>

      {/* Admissions Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Student</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Parent</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Contact</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Class</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAdmissions.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-8 text-gray-500">
                  No admission enquiries found matching your filters
                </td>
              </tr>
            ) : (
              filteredAdmissions.map((admission) => (
                <tr key={admission.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <User size={16} className="text-temple-maroon" />
                      <div>
                        <div className="font-medium text-gray-900">{admission.studentName}</div>
                        {admission.message && (
                          <div className="text-xs text-gray-500 mt-1 line-clamp-1 max-w-xs">
                            {admission.message}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <Users size={14} className="text-gray-400" />
                      <span className="text-sm">{admission.parentName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
                      <Mail size={12} />
                      <span className="truncate max-w-xs">{admission.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Phone size={12} />
                      <span>{admission.phone}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <GraduationCap size={14} className="text-temple-maroon" />
                      <span className="text-sm font-medium">{admission.classInterested}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                        admission.status === 'new'
                          ? 'bg-blue-100 text-blue-700'
                          : admission.status === 'contacted'
                            ? 'bg-yellow-100 text-yellow-700'
                            : admission.status === 'admitted'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {getStatusIcon(admission.status)}
                      {admission.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar size={14} />
                      <span>
                        {new Date(admission.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <select
                      value={admission.status}
                      onChange={(e) => updateStatus(admission.id, e.target.value)}
                      disabled={updating === admission.id}
                      className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-temple-maroon bg-white"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="admitted">Admitted</option>
                      <option value="rejected">Rejected</option>
                    </select>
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


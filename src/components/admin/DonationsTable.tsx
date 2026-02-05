'use client'

import { useState, useMemo } from 'react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { Search, Filter, DollarSign, Calendar, Mail, Phone, CheckCircle, Clock, XCircle } from 'lucide-react'

export interface Donation {
  id: string
  donorName: string
  donorEmail: string
  donorPhone?: string | null
  amount: number
  purpose: string
  paymentStatus: string
  frequency?: string
  createdAt: Date
}

export default function DonationsTable({ donations }: { donations: Donation[] }) {
  const [updating, setUpdating] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'name'>('date')

  const updateStatus = async (id: string, status: string) => {
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/donations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: status }),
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

  // Filter, search, and sort donations
  const filteredDonations = useMemo(() => {
    let filtered = donations.filter((donation) => {
      // Search filter
      const matchesSearch =
        searchQuery === '' ||
        donation.donorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        donation.donorEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (donation.donorPhone &&
          donation.donorPhone.toLowerCase().includes(searchQuery.toLowerCase())) ||
        donation.purpose.toLowerCase().includes(searchQuery.toLowerCase())

      // Status filter
      const matchesStatus =
        filterStatus === 'all' || donation.paymentStatus === filterStatus

      return matchesSearch && matchesStatus
    })

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'amount') {
        return b.amount - a.amount
      } else if (sortBy === 'name') {
        return a.donorName.localeCompare(b.donorName)
      } else {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }
    })

    return filtered
  }, [donations, searchQuery, filterStatus, sortBy])

  if (donations.length === 0) {
    return <p className="text-gray-500 text-center py-8">No donations found</p>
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
              placeholder="Search by donor name, email, phone, or purpose..."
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
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'name')}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-temple-maroon min-w-[150px]"
              >
                <option value="date">Sort by Date</option>
                <option value="amount">Sort by Amount</option>
                <option value="name">Sort by Name</option>
              </select>
            </div>
          </div>
        </div>
        {filteredDonations.length !== donations.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredDonations.length} of {donations.length} donations
          </p>
        )}
      </div>

      {/* Donations Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Donor</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Amount</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Purpose</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredDonations.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-8 text-gray-500">
                  No donations found matching your filters
                </td>
              </tr>
            ) : (
              filteredDonations.map((donation) => (
                <tr key={donation.id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900">{donation.donorName}</div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                      <Mail size={12} />
                      <span className="truncate max-w-xs">{donation.donorEmail}</span>
                    </div>
                    {donation.donorPhone && (
                      <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                        <Phone size={12} />
                        <span>{donation.donorPhone}</span>
                      </div>
                    )}
                    {donation.frequency && (
                      <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                        {donation.frequency}
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1">
                      <DollarSign size={16} className="text-green-600" />
                      <span className="font-semibold text-temple-maroon text-lg">
                        ₹{Number(donation.amount).toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded text-sm">
                      {donation.purpose}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${
                        donation.paymentStatus === 'completed'
                          ? 'bg-green-100 text-green-700'
                          : donation.paymentStatus === 'pending'
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {donation.paymentStatus === 'completed' ? (
                        <CheckCircle size={12} />
                      ) : donation.paymentStatus === 'pending' ? (
                        <Clock size={12} />
                      ) : (
                        <XCircle size={12} />
                      )}
                      {donation.paymentStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Calendar size={14} />
                      <span>
                        {new Date(donation.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(donation.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {donation.paymentStatus === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(donation.id, 'completed')}
                        disabled={updating === donation.id}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        {updating === donation.id ? 'Updating...' : 'Mark Complete'}
                      </Button>
                    )}
                    {donation.paymentStatus === 'completed' && (
                      <span className="text-xs text-green-600 font-medium">✓ Completed</span>
                    )}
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


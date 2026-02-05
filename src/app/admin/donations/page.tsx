import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { DollarSign, TrendingUp, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react'
import DonationsTable, { Donation } from '@/components/admin/DonationsTable'

export default async function AdminDonationsPage() {
  const rawDonations = await prisma.donation.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const donations: Donation[] = rawDonations.map((d: any) => ({
    id: d.id,
    donorName: d.donorName,
    donorEmail: d.donorEmail,
    donorPhone: d.donorPhone,
    amount: Number(d.amount),
    purpose: d.purpose,
    paymentStatus: d.paymentStatus,
    frequency: d.frequency,
    createdAt: d.createdAt,
  }))

  // Calculate comprehensive statistics
  const completed = donations.filter((d) => d.paymentStatus === 'completed')
  const pending = donations.filter((d) => d.paymentStatus === 'pending')
  const failed = donations.filter((d) => d.paymentStatus === 'failed')
  
  const totalAmount = completed.reduce((sum, d) => sum + d.amount, 0)
  const pendingAmount = pending.reduce((sum, d) => sum + d.amount, 0)
  const avgDonation = completed.length > 0 ? totalAmount / completed.length : 0
  
  // Recent donations (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentDonations = donations.filter(
    (d) => new Date(d.createdAt) >= thirtyDaysAgo
  )
  const recentAmount = recentDonations
    .filter((d) => d.paymentStatus === 'completed')
    .reduce((sum, d) => sum + d.amount, 0)

  const stats = [
    {
      title: 'Total Donations',
      value: donations.length,
      change: `${recentDonations.length} in last 30 days`,
      icon: DollarSign,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Completed',
      value: completed.length,
      change: `₹${totalAmount.toLocaleString()}`,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Pending',
      value: pending.length,
      change: `₹${pendingAmount.toLocaleString()}`,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Avg Donation',
      value: `₹${Math.round(avgDonation).toLocaleString()}`,
      change: `${recentDonations.length} recent`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Donations Management
        </h1>
        <p className="text-gray-600">View and manage all donations</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className={`${stat.bgColor} border-0 hover:shadow-lg transition-shadow`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${stat.color} mb-1`}>
                  {stat.value}
                </div>
                <p className="text-xs text-gray-600">{stat.change}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Additional Stats */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Donations Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{donations.length}</div>
              <div className="text-sm text-gray-600">Total Donations</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                ₹{totalAmount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Collected</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                ₹{pendingAmount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Pending Amount</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                ₹{recentAmount.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Last 30 Days</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign size={20} />
            All Donations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DonationsTable donations={donations} />
        </CardContent>
      </Card>
    </div>
  )
}


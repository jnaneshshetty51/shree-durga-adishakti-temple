import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { BookOpen, TrendingUp, Clock, CheckCircle, XCircle, Calendar } from 'lucide-react'
import RitualBookingsTable from '@/components/admin/RitualBookingsTable'

type RitualBooking = Awaited<ReturnType<typeof prisma.ritualBooking.findMany>>[number]

export default async function AdminRitualBookingsPage() {
  const bookings: RitualBooking[] = await prisma.ritualBooking.findMany({
    orderBy: { createdAt: 'desc' },
  })

  // Get all rituals for name lookup
  const rituals = await prisma.ritual.findMany({
    select: { id: true, name: true },
  })
  const ritualMap = new Map(rituals.map((r) => [r.id, r.name]))

  // Calculate comprehensive statistics
  const pending = bookings.filter((b: RitualBooking) => b.status === 'pending')
  const confirmed = bookings.filter((b: RitualBooking) => b.status === 'confirmed')
  const completed = bookings.filter((b: RitualBooking) => b.status === 'completed')
  const cancelled = bookings.filter((b: RitualBooking) => b.status === 'cancelled')

  // Recent bookings (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentBookings = bookings.filter(
    (b: RitualBooking) => new Date(b.createdAt) >= thirtyDaysAgo
  )

  // Upcoming bookings
  const upcomingBookings = bookings.filter(
    (b: RitualBooking) =>
      b.preferredDate && new Date(b.preferredDate) >= new Date()
  )

  const stats = [
    {
      title: 'Total Bookings',
      value: bookings.length,
      change: `${recentBookings.length} in last 30 days`,
      icon: BookOpen,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Pending',
      value: pending.length,
      change: 'Awaiting confirmation',
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Confirmed',
      value: confirmed.length,
      change: `${upcomingBookings.length} upcoming`,
      icon: CheckCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Completed',
      value: completed.length,
      change: 'Finished',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Ritual Bookings
        </h1>
        <p className="text-gray-600">Manage ritual booking requests</p>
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
            Bookings Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{bookings.length}</div>
              <div className="text-sm text-gray-600">Total Bookings</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{pending.length}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{confirmed.length}</div>
              <div className="text-sm text-gray-600">Confirmed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{completed.length}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen size={20} />
            All Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RitualBookingsTable bookings={bookings} ritualMap={ritualMap} />
        </CardContent>
      </Card>
    </div>
  )
}


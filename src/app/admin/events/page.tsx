import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, Calendar, Clock, TrendingUp } from 'lucide-react'
import EventsTable from '@/components/admin/EventsTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminEventsPage() {
  const events = await prisma.event.findMany({
    orderBy: { eventDate: 'desc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const now = new Date()
  const upcomingEvents = events.filter((e) => new Date(e.eventDate) >= now)
  const pastEvents = events.filter((e) => new Date(e.eventDate) < now)
  
  const eventTypes = {
    festival: events.filter((e) => e.eventType === 'festival').length,
    satsang: events.filter((e) => e.eventType === 'satsang').length,
    'special-pooja': events.filter((e) => e.eventType === 'special-pooja').length,
    other: events.filter((e) => e.eventType === 'other').length,
  }

  const stats = [
    {
      title: 'Total Events',
      value: events.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Upcoming',
      value: upcomingEvents.length,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Past Events',
      value: pastEvents.length,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'This Month',
      value: events.filter((e) => {
        const eventDate = new Date(e.eventDate)
        return (
          eventDate.getMonth() === now.getMonth() &&
          eventDate.getFullYear() === now.getFullYear()
        )
      }).length,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Events Management
          </h1>
          <p className="text-gray-600">Manage temple events and festivals</p>
        </div>
        <Link href={getAdminPathServer('events/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New Event
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => (
          <Card key={stat.title} className={`${stat.bgColor} border-0`}>
            <CardContent className="pt-6">
              <div className={`text-3xl font-bold ${stat.color} mb-1`}>
                {stat.value}
              </div>
              <p className="text-sm text-gray-600">{stat.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Event Types Breakdown */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Events by Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(eventTypes).map(([type, count]) => (
              <div key={type} className="text-center">
                <div className="text-2xl font-bold text-temple-maroon">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{type.replace('-', ' ')}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar size={20} />
            All Events
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EventsTable events={events} />
        </CardContent>
      </Card>
    </div>
  )
}


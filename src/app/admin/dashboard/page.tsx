import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import {
  DollarSign,
  Mail,
  GraduationCap,
  Calendar,
  TrendingUp,
  Users,
  Image as ImageIcon,
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions)
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Get comprehensive statistics
  const [
    totalDonations,
    pendingDonations,
    completedDonations,
    totalEnquiries,
    newEnquiries,
    totalAdmissions,
    pendingAdmissions,
    upcomingEvents,
    pastEvents,
    totalRitualBookings,
    pendingRitualBookings,
    totalDeities,
    totalRituals,
    totalGalleryImages,
    totalUsers,
    donationStats,
    recentDonations,
    recentEnquiries,
    recentAdmissions,
    recentRitualBookings,
    upcomingEventsList,
  ] = await Promise.all([
    prisma.donation.count(),
    prisma.donation.count({ where: { paymentStatus: 'pending' } }),
    prisma.donation.count({ where: { paymentStatus: 'completed' } }),
    prisma.contactEnquiry.count(),
    prisma.contactEnquiry.count({ where: { status: 'new' } }),
    prisma.admissionEnquiry.count(),
    prisma.admissionEnquiry.count({ where: { status: 'new' } }),
    prisma.event.count({
      where: {
        eventDate: {
          gte: new Date(),
        },
      },
    }),
    prisma.event.count({
      where: {
        eventDate: {
          lt: new Date(),
        },
      },
    }),
    prisma.ritualBooking.count(),
    prisma.ritualBooking.count({ where: { status: 'pending' } }),
    prisma.deity.count(),
    prisma.ritual.count(),
    prisma.galleryImage.count(),
    prisma.user.count(),
    prisma.donation.aggregate({
      where: { paymentStatus: 'completed' },
      _sum: { amount: true },
    }),
    prisma.donation.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        donorName: true,
        amount: true,
        paymentStatus: true,
        createdAt: true,
      },
    }),
    prisma.contactEnquiry.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        subject: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.admissionEnquiry.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        studentName: true,
        classInterested: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.ritualBooking.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        ritualId: true,
        status: true,
        preferredDate: true,
        createdAt: true,
      },
    }),
    prisma.event.findMany({
      take: 5,
      where: {
        eventDate: {
          gte: new Date(),
        },
      },
      orderBy: { eventDate: 'asc' },
      select: {
        id: true,
        title: true,
        eventDate: true,
        eventTime: true,
        eventType: true,
      },
    }),
  ])

  const totalDonationAmount = Number(donationStats._sum.amount || 0)

  const stats = [
    {
      title: 'Total Donations',
      value: totalDonations,
      change: `${pendingDonations} pending`,
      amount: `₹${totalDonationAmount.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      link: getAdminPathServer('donations', hostname),
    },
    {
      title: 'Contact Enquiries',
      value: totalEnquiries,
      change: `${newEnquiries} new`,
      icon: Mail,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      link: getAdminPathServer('enquiries', hostname),
    },
    {
      title: 'Admission Enquiries',
      value: totalAdmissions,
      change: `${pendingAdmissions} pending`,
      icon: GraduationCap,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      link: getAdminPathServer('admissions', hostname),
    },
    {
      title: 'Upcoming Events',
      value: upcomingEvents,
      change: `${pastEvents} past events`,
      icon: Calendar,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      link: getAdminPathServer('events', hostname),
    },
    {
      title: 'Ritual Bookings',
      value: totalRitualBookings,
      change: `${pendingRitualBookings} pending`,
      icon: BookOpen,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      link: getAdminPathServer('ritual-bookings', hostname),
    },
    {
      title: 'Content Items',
      value: totalDeities + totalRituals,
      change: `${totalDeities} deities, ${totalRituals} rituals`,
      icon: Sparkles,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: 'Gallery Images',
      value: totalGalleryImages,
      change: 'Total images',
      icon: ImageIcon,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
      link: getAdminPathServer('gallery', hostname),
    },
    {
      title: 'Admin Users',
      value: totalUsers,
      change: 'Total users',
      icon: Users,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
      link: getAdminPathServer('users', hostname),
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Dashboard
        </h1>
        <p className="text-gray-600">
          Welcome back, {session?.user?.name || 'Admin'}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 flex flex-wrap gap-3">
        <Link href={getAdminPathServer('events/new', hostname)}>
          <Button variant="outline" size="sm">
            <Calendar size={16} className="mr-2" />
            New Event
          </Button>
        </Link>
        <Link href={getAdminPathServer('gallery/upload', hostname)}>
          <Button variant="outline" size="sm">
            <ImageIcon size={16} className="mr-2" />
            Upload Image
          </Button>
        </Link>
        <Link href={getAdminPathServer('deities/new', hostname)}>
          <Button variant="outline" size="sm">
            <Sparkles size={16} className="mr-2" />
            Add Deity
          </Button>
        </Link>
        <Link href={getAdminPathServer('rituals/new', hostname)}>
          <Button variant="outline" size="sm">
            <BookOpen size={16} className="mr-2" />
            Add Ritual
          </Button>
        </Link>
      </div>

      {/* Statistics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon
          const content = (
            <Card
              key={stat.title}
              className={`hover:shadow-lg transition-shadow ${stat.bgColor} border-0`}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  {stat.title}
                </CardTitle>
                <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-temple-maroon mb-1">
                  {stat.value}
                </div>
                {stat.amount && (
                  <div className="text-lg font-semibold text-green-600 mb-1">
                    {stat.amount}
                  </div>
                )}
                <p className="text-xs text-gray-600">{stat.change}</p>
              </CardContent>
            </Card>
          )

          return stat.link ? (
            <Link key={stat.title} href={stat.link} className="block">
              {content}
            </Link>
          ) : (
            content
          )
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Donations</CardTitle>
            <Link href={getAdminPathServer('donations', hostname)}>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <RecentDonations donations={recentDonations} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Enquiries</CardTitle>
            <Link href={getAdminPathServer('enquiries', hostname)}>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <RecentEnquiries enquiries={recentEnquiries} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Upcoming Events</CardTitle>
            <Link href={getAdminPathServer('events', hostname)}>
              <Button variant="outline" size="sm">
                View All
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <UpcomingEvents events={upcomingEventsList} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentActivity
              admissions={recentAdmissions}
              bookings={recentRitualBookings}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function RecentDonations({ donations }: { donations: any[] }) {
  if (donations.length === 0) {
    return <p className="text-gray-500 text-sm">No donations yet</p>
  }

  return (
    <div className="space-y-3">
      {donations.map((donation: any) => (
        <div
          key={donation.id}
          className="flex items-center justify-between pb-3 border-b last:border-0 hover:bg-gray-50 p-2 rounded transition-colors"
        >
          <div className="flex-1">
            <p className="font-medium text-sm">{donation.donorName}</p>
            <p className="text-xs text-gray-500">
              {new Date(donation.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-temple-maroon">
              ₹{Number(donation.amount).toLocaleString()}
            </p>
            <span
              className={`text-xs px-2 py-1 rounded ${
                donation.paymentStatus === 'completed'
                  ? 'bg-green-100 text-green-700'
                  : donation.paymentStatus === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-red-100 text-red-700'
              }`}
            >
              {donation.paymentStatus}
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}

function RecentEnquiries({ enquiries }: { enquiries: any[] }) {
  if (enquiries.length === 0) {
    return <p className="text-gray-500 text-sm">No enquiries yet</p>
  }

  return (
    <div className="space-y-3">
      {enquiries.map((enquiry: any) => (
        <div
          key={enquiry.id}
          className="flex items-center justify-between pb-3 border-b last:border-0 hover:bg-gray-50 p-2 rounded transition-colors"
        >
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{enquiry.name}</p>
            <p className="text-xs text-gray-500 truncate">{enquiry.subject}</p>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded whitespace-nowrap ${
              enquiry.status === 'new'
                ? 'bg-blue-100 text-blue-700'
                : enquiry.status === 'replied'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
            }`}
          >
            {enquiry.status}
          </span>
        </div>
      ))}
    </div>
  )
}

function UpcomingEvents({ events }: { events: any[] }) {
  if (events.length === 0) {
    return <p className="text-gray-500 text-sm">No upcoming events</p>
  }

  return (
    <div className="space-y-3">
      {events.map((event: any) => (
        <div
          key={event.id}
          className="flex items-center justify-between pb-3 border-b last:border-0 hover:bg-gray-50 p-2 rounded transition-colors"
        >
          <div className="flex-1">
            <p className="font-medium text-sm">{event.title}</p>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
              <Calendar size={12} />
              <span>
                {new Date(event.eventDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              {event.eventTime && (
                <>
                  <Clock size={12} />
                  <span>{event.eventTime}</span>
                </>
              )}
            </div>
          </div>
          <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded text-xs whitespace-nowrap">
            {event.eventType}
          </span>
        </div>
      ))}
    </div>
  )
}

function RecentActivity({
  admissions,
  bookings,
}: {
  admissions: any[]
  bookings: any[]
}) {
  const activities = [
    ...admissions.slice(0, 3).map((a: any) => ({
      type: 'admission',
      text: `${a.studentName} - ${a.classInterested}`,
      status: a.status,
      date: a.createdAt,
    })),
    ...bookings.slice(0, 2).map((b: any) => ({
      type: 'booking',
      text: `Ritual booking by ${b.name}`,
      status: b.status,
      date: b.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5)

  if (activities.length === 0) {
    return <p className="text-gray-500 text-sm">No recent activity</p>
  }

  return (
    <div className="space-y-3">
      {activities.map((activity, index) => (
        <div
          key={index}
          className="flex items-center justify-between pb-3 border-b last:border-0 hover:bg-gray-50 p-2 rounded transition-colors"
        >
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{activity.text}</p>
            <p className="text-xs text-gray-500">
              {new Date(activity.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded whitespace-nowrap ${
              activity.status === 'new' || activity.status === 'pending'
                ? 'bg-yellow-100 text-yellow-700'
                : activity.status === 'completed' || activity.status === 'admitted'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-700'
            }`}
          >
            {activity.status}
          </span>
        </div>
      ))}
    </div>
  )
}


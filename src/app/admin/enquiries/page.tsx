import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Mail, TrendingUp, AlertCircle, CheckCircle, Clock, MessageSquare } from 'lucide-react'
import EnquiriesTable from '@/components/admin/EnquiriesTable'

type ContactEnquiry = Awaited<ReturnType<typeof prisma.contactEnquiry.findMany>>[number]

export default async function AdminEnquiriesPage() {
  const enquiries: ContactEnquiry[] = await prisma.contactEnquiry.findMany({
    orderBy: { createdAt: 'desc' },
  })

  // Calculate comprehensive statistics
  const newEnquiries = enquiries.filter((e: ContactEnquiry) => e.status === 'new')
  const readEnquiries = enquiries.filter((e: ContactEnquiry) => e.status === 'read')
  const repliedEnquiries = enquiries.filter((e: ContactEnquiry) => e.status === 'replied')
  const resolvedEnquiries = enquiries.filter((e: ContactEnquiry) => e.status === 'resolved')

  // Enquiry types breakdown
  const enquiryTypes = {
    temple: enquiries.filter((e: ContactEnquiry) => e.enquiryType === 'temple').length,
    donation: enquiries.filter((e: ContactEnquiry) => e.enquiryType === 'donation').length,
    'school-admissions': enquiries.filter(
      (e: ContactEnquiry) => e.enquiryType === 'school-admissions'
    ).length,
    'ritual-booking': enquiries.filter(
      (e: ContactEnquiry) => e.enquiryType === 'ritual-booking'
    ).length,
    other: enquiries.filter((e: ContactEnquiry) => e.enquiryType === 'other').length,
  }

  // Recent enquiries (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentEnquiries = enquiries.filter(
    (e: ContactEnquiry) => new Date(e.createdAt) >= thirtyDaysAgo
  )

  const stats = [
    {
      title: 'Total Enquiries',
      value: enquiries.length,
      change: `${recentEnquiries.length} in last 30 days`,
      icon: Mail,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'New',
      value: newEnquiries.length,
      change: 'Requires attention',
      icon: AlertCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Replied',
      value: repliedEnquiries.length,
      change: 'Response sent',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Resolved',
      value: resolvedEnquiries.length,
      change: 'Completed',
      icon: CheckCircle,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Contact Enquiries
        </h1>
        <p className="text-gray-600">Manage all contact form submissions</p>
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

      {/* Enquiry Types Breakdown */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Enquiries by Type
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(enquiryTypes).map(([type, count]) => (
              <div key={type} className="text-center">
                <div className="text-2xl font-bold text-temple-maroon">{count}</div>
                <div className="text-sm text-gray-600 capitalize">
                  {type.replace('-', ' ')}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare size={20} />
            All Enquiries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EnquiriesTable enquiries={enquiries} />
        </CardContent>
      </Card>
    </div>
  )
}


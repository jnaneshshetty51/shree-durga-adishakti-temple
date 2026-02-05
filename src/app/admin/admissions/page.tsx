import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { GraduationCap, TrendingUp, AlertCircle, CheckCircle, Clock, XCircle, Users } from 'lucide-react'
import AdmissionsTable from '@/components/admin/AdmissionsTable'

type AdmissionEnquiry = Awaited<ReturnType<typeof prisma.admissionEnquiry.findMany>>[number]

export default async function AdminAdmissionsPage() {
  const admissions: AdmissionEnquiry[] = await prisma.admissionEnquiry.findMany({
    orderBy: { createdAt: 'desc' },
  })

  // Calculate comprehensive statistics
  const newAdmissions = admissions.filter((a: AdmissionEnquiry) => a.status === 'new')
  const contacted = admissions.filter((a: AdmissionEnquiry) => a.status === 'contacted')
  const admitted = admissions.filter((a: AdmissionEnquiry) => a.status === 'admitted')
  const rejected = admissions.filter((a: AdmissionEnquiry) => a.status === 'rejected')

  // Class breakdown
  const classBreakdown = admissions.reduce((acc, admission) => {
    const className = admission.classInterested || 'Not specified'
    acc[className] = (acc[className] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Recent admissions (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentAdmissions = admissions.filter(
    (a: AdmissionEnquiry) => new Date(a.createdAt) >= thirtyDaysAgo
  )

  const stats = [
    {
      title: 'Total Enquiries',
      value: admissions.length,
      change: `${recentAdmissions.length} in last 30 days`,
      icon: GraduationCap,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'New',
      value: newAdmissions.length,
      change: 'Requires attention',
      icon: AlertCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Contacted',
      value: contacted.length,
      change: 'In process',
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
    {
      title: 'Admitted',
      value: admitted.length,
      change: 'Successfully enrolled',
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Admission Enquiries
        </h1>
        <p className="text-gray-600">Manage school admission enquiries</p>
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
            Admissions Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{admissions.length}</div>
              <div className="text-sm text-gray-600">Total Enquiries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{newAdmissions.length}</div>
              <div className="text-sm text-gray-600">New</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{contacted.length}</div>
              <div className="text-sm text-gray-600">Contacted</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{admitted.length}</div>
              <div className="text-sm text-gray-600">Admitted</div>
            </div>
          </div>
          {Object.keys(classBreakdown).length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 mb-3">
                <Users size={16} className="text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Enquiries by Class</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {Object.entries(classBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .map(([className, count]) => (
                    <div key={className} className="text-center p-2 bg-gray-50 rounded">
                      <div className="text-lg font-bold text-temple-maroon">{count}</div>
                      <div className="text-xs text-gray-600 truncate">{className}</div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap size={20} />
            All Admission Enquiries
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AdmissionsTable admissions={admissions} />
        </CardContent>
      </Card>
    </div>
  )
}


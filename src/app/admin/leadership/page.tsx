import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, UserCircle, TrendingUp, Image as ImageIcon, MessageSquare } from 'lucide-react'
import LeadershipTable from '@/components/admin/LeadershipTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminLeadershipPage() {
  const leadership = await prisma.leadership.findMany({
    orderBy: { order: 'asc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const leadersWithImages = leadership.filter((l) => l.imageUrl).length
  const leadersWithMessages = leadership.filter((l) => l.message).length
  const uniqueRoles = [...new Set(leadership.map((l) => l.role))].length
  const uniqueDesignations = [...new Set(leadership.map((l) => l.designation))].length

  const stats = [
    {
      title: 'Total Leaders',
      value: leadership.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'With Images',
      value: leadersWithImages,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'With Messages',
      value: leadersWithMessages,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'Unique Roles',
      value: uniqueRoles,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Leadership Management
          </h1>
          <p className="text-gray-600">Manage leadership profiles</p>
        </div>
        <Link href={getAdminPathServer('leadership/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New Leader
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

      {/* Quick Stats */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Leadership Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{leadership.length}</div>
              <div className="text-sm text-gray-600">Total Leaders</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{leadersWithImages}</div>
              <div className="text-sm text-gray-600">Have Images</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{uniqueRoles}</div>
              <div className="text-sm text-gray-600">Unique Roles</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{uniqueDesignations}</div>
              <div className="text-sm text-gray-600">Designations</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle size={20} />
            All Leadership
          </CardTitle>
        </CardHeader>
        <CardContent>
          <LeadershipTable leadership={leadership} />
        </CardContent>
      </Card>
    </div>
  )
}


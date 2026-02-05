import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, Users, Shield, UserCheck, TrendingUp } from 'lucide-react'
import UsersTable from '@/components/admin/UsersTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const adminUsers = users.filter((u) => u.role === 'admin')
  const regularUsers = users.filter((u) => u.role === 'user')

  // Recent users (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentUsers = users.filter((u) => new Date(u.createdAt) >= thirtyDaysAgo)

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      change: `${recentUsers.length} added in last 30 days`,
      icon: Users,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Admin Users',
      value: adminUsers.length,
      change: 'Full access',
      icon: Shield,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Regular Users',
      value: regularUsers.length,
      change: 'Limited access',
      icon: UserCheck,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            User Management
          </h1>
          <p className="text-gray-600">Manage admin users and permissions</p>
        </div>
        <Link href={getAdminPathServer('users/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New User
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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

      {/* Users Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Users Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{users.length}</div>
              <div className="text-sm text-gray-600">Total Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{adminUsers.length}</div>
              <div className="text-sm text-gray-600">Admin Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{regularUsers.length}</div>
              <div className="text-sm text-gray-600">Regular Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{recentUsers.length}</div>
              <div className="text-sm text-gray-600">Recent (30 days)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            All Users
          </CardTitle>
        </CardHeader>
        <CardContent>
          <UsersTable users={users} />
        </CardContent>
      </Card>
    </div>
  )
}


import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, BookOpen, TrendingUp, DollarSign, Clock } from 'lucide-react'
import RitualsTable, { Ritual } from '@/components/admin/RitualsTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminRitualsPage() {
  const rawRituals = await prisma.ritual.findMany({
    orderBy: { order: 'asc' },
  })

  const rituals: Ritual[] = rawRituals.map((r: any) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    suggestedDonation: Number(r.suggestedDonation),
    duration: r.duration,
    timing: r.timing,
    isActive: r.isActive,
    order: r.order,
  }))
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const activeRituals = rituals.filter((r) => r.isActive).length
  const inactiveRituals = rituals.filter((r) => !r.isActive).length
  const avgDonation = rituals.length > 0
    ? rituals.reduce((sum, r) => sum + r.suggestedDonation, 0) / rituals.length
    : 0
  const totalDonationRange = rituals.reduce((sum, r) => sum + r.suggestedDonation, 0)

  const stats = [
    {
      title: 'Total Rituals',
      value: rituals.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Active',
      value: activeRituals,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Inactive',
      value: inactiveRituals,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'Avg Donation',
      value: `₹${Math.round(avgDonation).toLocaleString()}`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Rituals & Services Management
          </h1>
          <p className="text-gray-600">Manage temple rituals and services</p>
        </div>
        <Link href={getAdminPathServer('rituals/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New Ritual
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
            Rituals Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{rituals.length}</div>
              <div className="text-sm text-gray-600">Total Rituals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{activeRituals}</div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                ₹{Math.round(avgDonation).toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Avg Donation</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                ₹{totalDonationRange.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Range</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen size={20} />
            All Rituals & Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RitualsTable rituals={rituals} />
        </CardContent>
      </Card>
    </div>
  )
}


import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, Sparkles, TrendingUp, Image as ImageIcon } from 'lucide-react'
import DeitiesTable from '@/components/admin/DeitiesTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminDeitiesPage() {
  const deities = await prisma.deity.findMany({
    orderBy: { order: 'asc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const deitiesWithImages = deities.filter((d) => d.imageUrl).length
  const deitiesWithFestivals = deities.filter((d) => d.festivals.length > 0).length
  const deitiesWithSpecialDays = deities.filter((d) => d.specialDays.length > 0).length

  const stats = [
    {
      title: 'Total Deities',
      value: deities.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'With Images',
      value: deitiesWithImages,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'With Festivals',
      value: deitiesWithFestivals,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'With Special Days',
      value: deitiesWithSpecialDays,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Deities Management
          </h1>
          <p className="text-gray-600">Manage temple deities information</p>
        </div>
        <Link href={getAdminPathServer('deities/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New Deity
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
            Deities Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{deities.length}</div>
              <div className="text-sm text-gray-600">Total Deities</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{deitiesWithImages}</div>
              <div className="text-sm text-gray-600">Have Images</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {deities.reduce((sum, d) => sum + d.festivals.length, 0)}
              </div>
              <div className="text-sm text-gray-600">Total Festivals</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {deities.reduce((sum, d) => sum + d.specialDays.length, 0)}
              </div>
              <div className="text-sm text-gray-600">Special Days</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles size={20} />
            All Deities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DeitiesTable deities={deities} />
        </CardContent>
      </Card>
    </div>
  )
}


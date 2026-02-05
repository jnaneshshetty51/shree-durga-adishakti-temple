import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, Tag, TrendingUp, CheckCircle, XCircle } from 'lucide-react'
import DonationCategoriesTable from '@/components/admin/DonationCategoriesTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminDonationCategoriesPage() {
  const categories = await prisma.donationCategory.findMany({
    orderBy: { order: 'asc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const activeCategories = categories.filter((c) => c.isActive).length
  const inactiveCategories = categories.filter((c) => !c.isActive).length

  const stats = [
    {
      title: 'Total Categories',
      value: categories.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Active',
      value: activeCategories,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Inactive',
      value: inactiveCategories,
      color: 'text-gray-600',
      bgColor: 'bg-gray-50',
    },
    {
      title: 'Display Order',
      value: categories.length > 0 ? `${categories[0].order} - ${categories[categories.length - 1].order}` : 'N/A',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Donation Categories
          </h1>
          <p className="text-gray-600">Manage donation categories</p>
        </div>
        <Link href={getAdminPathServer('donation-categories/new', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Add New Category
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
            Categories Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-temple-maroon">{categories.length}</div>
              <div className="text-sm text-gray-600">Total Categories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{activeCategories}</div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-600">{inactiveCategories}</div>
              <div className="text-sm text-gray-600">Inactive</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {categories.filter((c) => c.order === 0).length}
              </div>
              <div className="text-sm text-gray-600">Priority (Order 0)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag size={20} />
            All Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DonationCategoriesTable categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}


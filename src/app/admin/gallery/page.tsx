import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Plus, Image as ImageIcon, TrendingUp } from 'lucide-react'
import GalleryTable from '@/components/admin/GalleryTable'
import { getAdminPathServer } from '@/lib/utils'

export default async function AdminGalleryPage() {
  const images = await prisma.galleryImage.findMany({
    orderBy: { createdAt: 'desc' },
  })
  
  const headersList = await headers()
  const hostname = headersList.get('host') || ''

  // Calculate statistics
  const categoryStats = {
    temple: images.filter((img) => img.category === 'temple').length,
    festivals: images.filter((img) => img.category === 'festivals').length,
    devotees: images.filter((img) => img.category === 'devotees').length,
    school: images.filter((img) => img.category === 'school').length,
  }

  const stats = [
    {
      title: 'Total Images',
      value: images.length,
      color: 'text-temple-maroon',
      bgColor: 'bg-temple-maroon/10',
    },
    {
      title: 'Temple',
      value: categoryStats.temple,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Festivals',
      value: categoryStats.festivals,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'School',
      value: categoryStats.school,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
            Gallery Management
          </h1>
          <p className="text-gray-600">Manage temple and school gallery images</p>
        </div>
        <Link href={getAdminPathServer('gallery/upload', hostname)}>
          <Button>
            <Plus size={20} className="mr-2" />
            Upload Image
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

      {/* Category Breakdown */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp size={20} />
            Images by Category
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(categoryStats).map(([category, count]) => (
              <div key={category} className="text-center">
                <div className="text-2xl font-bold text-temple-maroon">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{category}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon size={20} />
            All Images
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GalleryTable images={images} />
        </CardContent>
      </Card>
    </div>
  )
}


'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import { Trash2, Search, Filter, Grid3x3, List, Eye, Calendar } from 'lucide-react'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'

interface GalleryImage {
  id: string
  fileUrl: string
  fileName: string
  category: string
  altText: string | null
  createdAt: Date
}

export default function GalleryTable({ images }: { images: GalleryImage[] }) {
  const [deleting, setDeleting] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return

    setDeleting(id)
    try {
      const res = await fetch(`/api/admin/gallery/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        window.location.reload()
      } else {
        alert('Failed to delete image')
      }
    } catch (error) {
      alert('Error deleting image')
    } finally {
      setDeleting(null)
    }
  }

  // Filter and search images
  const filteredImages = useMemo(() => {
    return images.filter((image) => {
      const matchesSearch =
        searchQuery === '' ||
        image.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (image.altText &&
          image.altText.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        filterCategory === 'all' || image.category === filterCategory

      return matchesSearch && matchesCategory
    })
  }, [images, searchQuery, filterCategory])

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'temple', label: 'Temple' },
    { value: 'festivals', label: 'Festivals' },
    { value: 'devotees', label: 'Devotees' },
    { value: 'school', label: 'School' },
  ]

  if (images.length === 0) {
    return <p className="text-gray-500 text-center py-8">No images found</p>
  }

  return (
    <div>
      {/* Search, Filter, and View Toggle */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Search images by name or alt text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                options={categories}
                className="pl-10 min-w-[150px]"
              />
            </div>
            <div className="flex border rounded-lg overflow-hidden">
              <Button
                variant={viewMode === 'grid' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="rounded-none border-0"
              >
                <Grid3x3 size={16} />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'primary' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="rounded-none border-0"
              >
                <List size={16} />
              </Button>
            </div>
          </div>
        </div>
        {filteredImages.length !== images.length && (
          <p className="text-sm text-gray-600">
            Showing {filteredImages.length} of {images.length} images
          </p>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <Image
              src={selectedImage}
              alt="Preview"
              width={1200}
              height={800}
              className="rounded-lg object-contain max-h-[90vh]"
            />
            <Button
              variant="outline"
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-white"
            >
              Close
            </Button>
          </div>
        </div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredImages.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No images found matching your filters
            </div>
          ) : (
            filteredImages.map((image) => (
              <div
                key={image.id}
                className="border rounded-lg overflow-hidden hover:shadow-lg transition-all group"
              >
                <div className="relative h-48 bg-gray-100 cursor-pointer">
                  <Image
                    src={image.fileUrl}
                    alt={image.altText || image.fileName}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform"
                    onClick={() => setSelectedImage(image.fileUrl)}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} />
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded-full text-xs font-medium capitalize">
                      {image.category}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(image.id)}
                      disabled={deleting === image.id}
                      className="hover:bg-red-50"
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </Button>
                  </div>
                  <p className="text-sm font-medium truncate mb-1">{image.fileName}</p>
                  {image.altText && (
                    <p className="text-xs text-gray-500 line-clamp-2">{image.altText}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                    <Calendar size={12} />
                    {new Date(image.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* List View */}
      {viewMode === 'list' && (
        <div className="space-y-4">
          {filteredImages.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No images found matching your filters
            </div>
          ) : (
            filteredImages.map((image) => (
              <div
                key={image.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow flex items-center gap-4"
              >
                <div className="relative w-24 h-24 bg-gray-100 rounded overflow-hidden flex-shrink-0 cursor-pointer">
                  <Image
                    src={image.fileUrl}
                    alt={image.altText || image.fileName}
                    fill
                    className="object-cover hover:scale-105 transition-transform"
                    onClick={() => setSelectedImage(image.fileUrl)}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-medium text-gray-900 truncate">{image.fileName}</p>
                    <span className="px-2 py-1 bg-temple-gold-light text-temple-maroon rounded-full text-xs font-medium capitalize ml-2">
                      {image.category}
                    </span>
                  </div>
                  {image.altText && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">{image.altText}</p>
                  )}
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Calendar size={12} />
                    Uploaded {new Date(image.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(image.id)}
                  disabled={deleting === image.id}
                  className="hover:bg-red-50 flex-shrink-0"
                >
                  <Trash2 size={16} className="text-red-600" />
                </Button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}


'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import { getAdminPath } from '@/lib/utils'

const leadershipSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  designation: z.string().min(2, 'Designation must be at least 2 characters'),
  role: z.string().min(2, 'Role must be at least 2 characters'),
  bio: z.string().min(10, 'Bio must be at least 10 characters'),
  message: z.string().optional(),
  imageUrl: z.string().url('Invalid URL format').optional().or(z.literal('')),
  order: z.number().default(0),
})

type LeadershipFormData = z.infer<typeof leadershipSchema>

export default function EditLeadershipPage() {
  const router = useRouter()
  const params = useParams()
  const leaderId = params.id as string
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LeadershipFormData>({
    resolver: zodResolver(leadershipSchema),
  })

  useEffect(() => {
    const fetchLeader = async () => {
      try {
        const res = await fetch(`/api/admin/leadership/${leaderId}`)
        if (res.ok) {
          const { leader } = await res.json()
          setValue('name', leader.name)
          setValue('designation', leader.designation)
          setValue('role', leader.role)
          setValue('bio', leader.bio)
          setValue('message', leader.message || '')
          setValue('imageUrl', leader.imageUrl || '')
          setValue('order', leader.order)
        }
      } catch (error) {
        alert('Error loading leadership profile')
      } finally {
        setLoading(false)
      }
    }

    if (leaderId) {
      fetchLeader()
    }
  }, [leaderId, setValue])

  const onSubmit = async (data: LeadershipFormData) => {
    setSubmitting(true)
    try {
      const res = await fetch(`/api/admin/leadership/${leaderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          imageUrl: data.imageUrl || null,
        }),
      })

      if (res.ok) {
        router.push(getAdminPath('leadership'))
      } else {
        const errorData = await res.json()
        alert(errorData.error || 'Failed to update leadership profile')
      }
    } catch (error) {
      alert('Error updating leadership profile')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="text-center py-12">Loading...</div>
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2">
          Edit Leadership Profile
        </h1>
        <p className="text-gray-600">Update leadership profile information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Leadership Details</CardTitle>
          <CardDescription>Update the leadership profile information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <Input id="name" {...register('name')} placeholder="Full name" />
              {errors.name && (
                <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="designation"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Designation *
                </label>
                <Input
                  id="designation"
                  {...register('designation')}
                  placeholder="e.g., President, Secretary"
                />
                {errors.designation && (
                  <p className="text-red-600 text-sm mt-1">{errors.designation.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                  Role *
                </label>
                <Input id="role" {...register('role')} placeholder="e.g., Board Member" />
                {errors.role && (
                  <p className="text-red-600 text-sm mt-1">{errors.role.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
                Biography *
              </label>
              <Textarea
                id="bio"
                {...register('bio')}
                placeholder="Detailed biography"
                rows={6}
              />
              {errors.bio && (
                <p className="text-red-600 text-sm mt-1">{errors.bio.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                Message (Optional)
              </label>
              <Textarea
                id="message"
                {...register('message')}
                placeholder="Personal message or quote"
                rows={3}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="imageUrl"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Image URL
                </label>
                <Input
                  id="imageUrl"
                  {...register('imageUrl')}
                  placeholder="https://example.com/image.jpg"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload image to gallery first, then paste URL here
                </p>
                {errors.imageUrl && (
                  <p className="text-red-600 text-sm mt-1">{errors.imageUrl.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-1">
                  Display Order
                </label>
                <Input
                  id="order"
                  type="number"
                  {...register('order', { valueAsNumber: true })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Lower numbers appear first (0 = first)
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Updating...' : 'Update Profile'}
              </Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

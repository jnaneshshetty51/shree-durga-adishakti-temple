'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Select from '@/components/ui/Select'
import {
  Settings,
  FileText,
  Globe,
  Mail,
  CreditCard,
  Save,
  RotateCcw,
  CheckCircle,
  AlertCircle,
} from 'lucide-react'

interface PageContent {
  id?: string
  pageKey: string
  title?: string
  content: string
  metadata?: string
}

const pageKeys = [
  { value: 'home-hero', label: 'Home - Hero Section' },
  { value: 'temple-about', label: 'Temple - About Page' },
  { value: 'school-about', label: 'School - About Page' },
  { value: 'temple-services', label: 'Temple - Services Page' },
  { value: 'contact-info', label: 'Contact Information' },
]

export default function AdminSettingsPage() {
  const [selectedPage, setSelectedPage] = useState<string>('home-hero')
  const [pageContent, setPageContent] = useState<PageContent>({
    pageKey: 'home-hero',
    title: '',
    content: '',
    metadata: '',
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  )

  useEffect(() => {
    loadPageContent()
  }, [selectedPage])

  const loadPageContent = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const res = await fetch(`/api/admin/page-content/${selectedPage}`)
      if (res.ok) {
        const data = await res.json()
        if (data.content) {
          setPageContent({
            id: data.content.id,
            pageKey: data.content.pageKey,
            title: data.content.title || '',
            content: data.content.content || '',
            metadata: data.content.metadata || '',
          })
        } else {
          setPageContent({
            pageKey: selectedPage,
            title: '',
            content: '',
            metadata: '',
          })
        }
      } else {
        setPageContent({
          pageKey: selectedPage,
          title: '',
          content: '',
          metadata: '',
        })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error loading page content' })
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)
    try {
      const method = pageContent.id ? 'PUT' : 'POST'
      const url = pageContent.id
        ? `/api/admin/page-content/${pageContent.id}`
        : '/api/admin/page-content'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageKey: selectedPage,
          title: pageContent.title,
          content: pageContent.content,
          metadata: pageContent.metadata,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setPageContent((prev) => ({ ...prev, id: data.content.id }))
        setMessage({ type: 'success', text: 'Page content saved successfully!' })
      } else {
        const errorData = await res.json()
        setMessage({ type: 'error', text: errorData.error || 'Failed to save content' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Error saving page content' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-temple-maroon mb-2 flex items-center gap-2">
          <Settings size={32} />
          Settings
        </h1>
        <p className="text-gray-600">Manage website settings and page content</p>
      </div>

      {message && (
        <div
          className={`mb-6 p-4 rounded-lg flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span>{message.text}</span>
        </div>
      )}

      <div className="space-y-6">
        {/* Page Content Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText size={20} />
              Page Content Management
            </CardTitle>
            <CardDescription>
              Edit and manage content for different pages on the website
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <label
                htmlFor="pageKey"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Select Page
              </label>
              <Select
                id="pageKey"
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
                options={pageKeys}
              />
            </div>

            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-temple-maroon"></div>
                <p className="mt-2 text-gray-600">Loading page content...</p>
              </div>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="title"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Page Title (Optional)
                  </label>
                  <Input
                    id="title"
                    value={pageContent.title}
                    onChange={(e) =>
                      setPageContent({ ...pageContent, title: e.target.value })
                    }
                    placeholder="Enter page title"
                  />
                </div>

                <div>
                  <label
                    htmlFor="content"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Content <span className="text-red-500">*</span>
                  </label>
                  <Textarea
                    id="content"
                    value={pageContent.content}
                    onChange={(e) =>
                      setPageContent({ ...pageContent, content: e.target.value })
                    }
                    placeholder="Page content (HTML or plain text)"
                    rows={12}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    You can use HTML tags for formatting. For JSON content, use the metadata
                    field.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="metadata"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Metadata (JSON - Optional)
                  </label>
                  <Textarea
                    id="metadata"
                    value={pageContent.metadata}
                    onChange={(e) =>
                      setPageContent({ ...pageContent, metadata: e.target.value })
                    }
                    placeholder='{"key": "value"}'
                    rows={6}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Additional metadata in JSON format for structured data
                  </p>
                </div>

                <div className="flex gap-4 pt-2">
                  <Button
                    onClick={handleSave}
                    disabled={saving || !pageContent.content}
                    className="bg-temple-maroon hover:bg-temple-maroon/90"
                  >
                    <Save size={16} className="mr-2" />
                    {saving ? 'Saving...' : 'Save Content'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={loadPageContent}
                    disabled={loading || saving}
                  >
                    <RotateCcw size={16} className="mr-2" />
                    Reset
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* General Settings */}
        <Card className="opacity-75">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe size={20} />
              General Settings
            </CardTitle>
            <CardDescription>Website-wide configuration settings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <Globe size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">
                General settings configuration coming soon.
              </p>
              <p className="text-sm text-gray-500">
                This will include site name, contact information, and other global settings.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Email Configuration */}
        <Card className="opacity-75">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail size={20} />
              Email Configuration
            </CardTitle>
            <CardDescription>Configure email service for notifications</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <Mail size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">
                Email settings configuration coming soon.
              </p>
              <p className="text-sm text-gray-500">
                This will include SMTP settings for sending notifications and enquiry responses.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Gateway */}
        <Card className="opacity-75">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard size={20} />
              Payment Gateway
            </CardTitle>
            <CardDescription>Configure payment gateway for donations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-6 text-center">
              <CreditCard size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">
                Payment gateway settings coming soon.
              </p>
              <p className="text-sm text-gray-500">
                This will include Razorpay or other payment gateway configuration.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

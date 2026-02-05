import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import { handleApiError, ValidationError } from '@/lib/errors'
import { sanitizeString, sanitizeHtml } from '@/lib/sanitize'
import { z } from 'zod'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// Validation schema
const pageContentSchema = z.object({
  pageKey: z.string().min(1, 'Page key is required').max(100),
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Content is required'),
  metadata: z.string().max(10000).optional(),
})

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const { searchParams } = new URL(request.url)
    const pageKey = searchParams.get('pageKey')

    if (pageKey) {
      const content = await prisma.pageContent.findUnique({
        where: { pageKey },
      })
      return NextResponse.json({ content })
    }

    const allContent = await prisma.pageContent.findMany({
      orderBy: { updatedAt: 'desc' },
    })

    return NextResponse.json({ content: allContent })
  } catch (error) {
    const { message, statusCode } = handleApiError(error)
    return NextResponse.json({ error: message }, { status: statusCode })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAdmin()
    const body = await request.json()

    // Validate input with Zod
    const validationResult = pageContentSchema.safeParse(body)

    if (!validationResult.success) {
      const error = new ValidationError('Validation failed', {
        fields: validationResult.error.flatten().fieldErrors,
      })
      const { message, statusCode, details } = handleApiError(error)
      return NextResponse.json({ error: message, details }, { status: statusCode })
    }

    const data = validationResult.data

    // Check if page content with this key already exists
    const existing = await prisma.pageContent.findUnique({
      where: { pageKey: data.pageKey },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Page content with this key already exists. Use PUT to update.' },
        { status: 400 }
      )
    }

    // Sanitize inputs
    const sanitizedData = {
      pageKey: sanitizeString(data.pageKey),
      title: data.title ? sanitizeString(data.title) : null,
      content: sanitizeHtml(data.content), // HTML content
      metadata: data.metadata ? sanitizeString(data.metadata) : null,
      updatedBy: session.user.id,
    }

    const content = await prisma.pageContent.create({
      data: sanitizedData,
    })

    return NextResponse.json({ success: true, content })
  } catch (error) {
    const { message, statusCode } = handleApiError(error)
    return NextResponse.json({ error: message }, { status: statusCode })
  }
}

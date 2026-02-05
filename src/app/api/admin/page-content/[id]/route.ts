import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin'
import { handleApiError, ValidationError, NotFoundError } from '@/lib/errors'
import { sanitizeString, sanitizeHtml } from '@/lib/sanitize'
import { z } from 'zod'

// Validation schema
const pageContentSchema = z.object({
  pageKey: z.string().min(1, 'Page key is required').max(100),
  title: z.string().max(200).optional(),
  content: z.string().min(1, 'Content is required'),
  metadata: z.string().max(10000).optional(),
})

// GET by id or pageKey (check if id is UUID, otherwise treat as pageKey)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await params

    // Check if it's a UUID (36 chars with hyphens) or pageKey
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)

    const content = isUUID
      ? await prisma.pageContent.findUnique({
          where: { id },
        })
      : await prisma.pageContent.findUnique({
          where: { pageKey: id },
        })

    if (!content) {
      const error = new NotFoundError('Page content not found')
      const { message, statusCode } = handleApiError(error)
      return NextResponse.json({ error: message }, { status: statusCode })
    }

    return NextResponse.json({ content })
  } catch (error) {
    const { message, statusCode } = handleApiError(error)
    return NextResponse.json({ error: message }, { status: statusCode })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin()
    const { id } = await params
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

    // Check if content exists
    const existing = await prisma.pageContent.findUnique({
      where: { id },
    })

    if (!existing) {
      const error = new NotFoundError('Page content not found')
      const { message, statusCode } = handleApiError(error)
      return NextResponse.json({ error: message }, { status: statusCode })
    }

    // If pageKey is being changed, check if new key already exists
    if (data.pageKey !== existing.pageKey) {
      const keyExists = await prisma.pageContent.findUnique({
        where: { pageKey: data.pageKey },
      })
      if (keyExists) {
        return NextResponse.json(
          { error: 'Page content with this key already exists' },
          { status: 400 }
        )
      }
    }

    // Sanitize inputs
    const sanitizedData = {
      pageKey: sanitizeString(data.pageKey),
      title: data.title ? sanitizeString(data.title) : null,
      content: sanitizeHtml(data.content), // HTML content
      metadata: data.metadata ? sanitizeString(data.metadata) : null,
      updatedBy: session.user.id,
    }

    const content = await prisma.pageContent.update({
      where: { id },
      data: sanitizedData,
    })

    return NextResponse.json({ success: true, content })
  } catch (error) {
    const { message, statusCode } = handleApiError(error)
    return NextResponse.json({ error: message }, { status: statusCode })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await params

    // Check if content exists
    const existing = await prisma.pageContent.findUnique({
      where: { id },
    })

    if (!existing) {
      const error = new NotFoundError('Page content not found')
      const { message, statusCode } = handleApiError(error)
      return NextResponse.json({ error: message }, { status: statusCode })
    }

    await prisma.pageContent.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    const { message, statusCode } = handleApiError(error)
    return NextResponse.json({ error: message }, { status: statusCode })
  }
}

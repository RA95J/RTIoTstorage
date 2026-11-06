import { z } from 'zod'

const toNumber = (value) => (value === '' || value == null ? undefined : Number(value))

const isHttpUrl = (value) => {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export const productSchema = z.object({
  name: z.string()
    .trim()
    .min(3, 'Name must be at least 3 characters')
    .max(50, 'Name can be at most 50 characters'),

  part_number: z.string()
    .trim()
    .min(1, 'Part number is required')
    .max(50, 'Part number can be at most 50 characters')
    .regex(/^[A-Za-z0-9\-_./#+ ]+$/, 'Part number can only contain letters, numbers and - _ . / # +'),

  manufacturer: z.string()
    .trim()
    .min(2, 'Manufacturer must be at least 2 characters')
    .max(20, 'Manufacturer can be at most 20 characters'),

  hyperlink: z.string()
    .trim()
    .max(2048, 'Hyperlink is too long')
    .refine((v) => v === '' || isHttpUrl(v), 'Enter a valid link starting with http:// or https://'),

  category_id: z.preprocess(
    toNumber,
    z.number({ message: 'Select a category' }).int('Select a category').positive('Select a category')
  ),

  shelf_id: z.preprocess(
    toNumber,
    z.number({ message: 'Select a location and a shelf space' })
      .int('Select a location and a shelf space')
      .positive('Select a location and a shelf space')
  ),

  quantity: z.preprocess(
    toNumber,
    z.number({ message: 'Quantity is required and must be a number' })
      .int('Quantity must be a whole number')
      .min(0, 'Quantity cannot be negative')
      .max(1000000, 'Quantity is too large')
  )
})
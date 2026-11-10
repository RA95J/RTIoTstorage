import { z } from 'zod'

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(5, 'Name is required')
    .max(18, 'Name must be at most 18 characters'),
  parent_id: z
    .number()
    .int('Invalid parent category')
    .positive('Invalid parent category')
    .nullable()
    .default(null)
})

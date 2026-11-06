import { z } from 'zod'

const codeField = (label) =>
  z.string().trim()
    .min(1, `${label} is required`)
    .max(10, `${label} must be at most 10 characters`)
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9_-]*$/,
      `${label} may only contain letters, numbers, - and _`
    )

export const shelfSchema = z.object({
  location: codeField('Location'),
  shelf_space: codeField('Shelf space'),
}).strict() // hylkää tuntemattomat kentät

export const idSchema = z.coerce.number().int().positive()
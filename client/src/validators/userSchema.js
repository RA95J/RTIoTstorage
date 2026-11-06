import { z } from 'zod'

export const ROLES = ['user', 'admin']

const passwordRules = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password can be at most 72 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain at least one special character')

// When editing, an empty password means "keep the current password"
export const buildUserSchema = (editing = false) =>
  z.object({
    username: z.string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username can be at most 30 characters')
      .regex(/^[A-Za-zÅÄÖåäö]+( [A-Za-zÅÄÖåäö]+)*$/, 'Username can only contain letters and single spaces'),

    email: z.string()
      .trim()
      .min(1, 'Email is required')
      .max(254, 'Email can be at most 254 characters')
      .email('Enter a valid email address'),

    password: editing
      ? z.union([z.literal(''), passwordRules])
      : z.string().min(1, 'Password is required').pipe(passwordRules),

    role: z.enum(ROLES, { message: 'Select a valid role' })
  })
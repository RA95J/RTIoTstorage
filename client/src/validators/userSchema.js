import { z } from 'zod'

export const ROLES = ['user', 'admin']

// The schema depends on mode: when editing, the password may be left empty
export const buildUserSchema = (editing = false) => {
  const password = z.string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password can be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password must contain a letter')
    .regex(/\d/, 'Password must contain a number')
    .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Password must contain a special character')

  return z.object({
    username: z.string()
      .trim()
      .min(1, 'Username is required')
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username can be at most 30 characters')
      .regex(/^[A-ZÅÄÖ][a-zåäö]+(?: [A-ZÅÄÖ][a-zåäö]+)*$/, 'Only letters and spaces are allowed. First and last names must start with a capital letter.'),

    email: z.string()
      .trim()
      .min(1, 'Email is required')
      .max(254, 'Email is too long')
      .email('Enter a valid email address'),
    password: editing ? password.optional() : password,
  })
}
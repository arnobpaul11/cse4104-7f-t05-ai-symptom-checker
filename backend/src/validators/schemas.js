const { z } = require('zod');

const LANGS = ['bn', 'en'];

// zod 4: one `error` function replaces required_error / invalid_type_error.
const typeError = (label) => (iss) => (iss.input === undefined ? `${label} is required` : `${label} must be a valid value`);
const strError = (label) => (iss) => (iss.input === undefined ? `${label} is required` : `${label} must be a string`);
const GENDERS = ['male', 'female', 'other', 'prefer_not_to_say'];

// bcrypt only uses the first 72 BYTES of a password, so longer ones are rejected instead of silently truncated.
const password = z
  .string({ error: strError('Password') })
  .min(8, 'Password must be at least 8 characters')
  .refine((v) => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 bytes')
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), 'Password must contain at least one letter and one number');

const email = z
  .string({ error: strError('Email') })
  .trim()
  .toLowerCase()
  .max(150, 'Email must be at most 150 characters')
  .email('Email format is invalid');

const fullName = z
  .string({ error: strError('Full name') })
  .trim()
  .min(2, 'Full name must be at least 2 characters')
  .max(100, 'Full name must be at most 100 characters');

const uuid = z.string().uuid({ error: 'Must be a valid UUID' });

// Optional free-text health fields: trimmed, max length, empty string allowed (clears the field).
const longText = (label) => z.string({ error: `${label} must be a string` }).trim().max(2000, `${label} must be at most 2000 characters`);

const register = z.object({ full_name: fullName, email, password }).strict();

const login = z.object({
  email,
  password: z.string({ error: strError('Password') }).min(1, 'Password is required').max(200),
}).strict();

const dateOfBirth = z
  .string({ error: 'date_of_birth must be a string (YYYY-MM-DD)' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'date_of_birth must use the format YYYY-MM-DD')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v; // rejects 2024-02-31
  }, 'date_of_birth is not a real calendar date')
  .refine((v) => new Date(`${v}T00:00:00Z`) <= new Date(), 'date_of_birth cannot be in the future')
  .refine((v) => v >= '1900-01-01', 'date_of_birth is too far in the past');

const updateProfile = z
  .object({
    full_name: fullName.optional(),
    preferred_language: z.enum(LANGS, { error: 'preferred_language must be bn or en' }).optional(),
    date_of_birth: dateOfBirth.nullable().optional(),
    gender: z.enum(GENDERS, { error: `gender must be one of: ${GENDERS.join(', ')}` }).nullable().optional(),
    allergies: longText('allergies').nullable().optional(),
    existing_conditions: longText('existing_conditions').nullable().optional(),
    current_medications: longText('current_medications').nullable().optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, 'Send at least one field to update');

const historyQuery = z.object({
  page: z.coerce.number().int('page must be an integer').min(1, 'page must be at least 1').default(1),
  limit: z.coerce.number().int('limit must be an integer').min(1, 'limit must be at least 1').max(50, 'limit must be at most 50').default(20),
});

const idParam = z.object({ id: uuid });

const deleteAllQuery = z.object({ confirm: z.literal('true', { error: 'Add ?confirm=true to delete all history' }) });

const contentQuery = z.object({
  type: z.enum(['DISCLAIMER', 'SAFETY_NOTICE'], { error: 'type must be DISCLAIMER or SAFETY_NOTICE' }),
  lang: z.enum(LANGS, { error: 'lang must be bn or en' }),
});

const adminUsersQuery = z.object({
  search: z.string().trim().max(100).default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

const statusBody = z.object({ is_active: z.boolean({ error: (iss) => (iss.input === undefined ? 'is_active is required' : 'is_active must be true or false') }) }).strict();

module.exports = { register, login, updateProfile, historyQuery, idParam, deleteAllQuery, contentQuery, adminUsersQuery, statusBody };

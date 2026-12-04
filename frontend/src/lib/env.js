import { z } from 'zod'

const environmentSchema = z.object({
  VITE_API_BASE_URL: z
    .url()
    .refine(
      (value) => ['http:', 'https:'].includes(new URL(value).protocol),
      'API URL must use HTTP or HTTPS.',
    ),
})

export const environment = environmentSchema.safeParse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
})

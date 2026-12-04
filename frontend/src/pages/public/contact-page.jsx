import { useState } from 'react'
import { ArrowRight, MessageSquare, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { FormField } from '@/components/common/form-field.jsx'
import { Modal } from '@/components/common/modal.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter at least 2 characters.').max(100),
  email: z.email('Please enter a valid email address.').trim().max(254),
  subject: z.string().trim().min(3, 'Please enter a subject of at least 3 characters.').max(120),
  message: z.string().trim().min(10, 'Please enter a message of at least 10 characters.').max(2000),
})
export default function ContactPage() {
  const [preview, setPreview] = useState(null)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  })
  const message = useWatch({ control, name: 'message' })
  return (
    <PageContainer className="py-14 sm:py-18">
      <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
        <div>
          <PageHeader
            eyebrow="Let's connect"
            title="Good conversations start with a clear idea."
            description="Ask about the product direction, share a workflow challenge, or tell us what would make your team's planning a little clearer."
          />
          <Badge variant="outline">Contact form · Local preview</Badge>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">
            You can validate and preview your message below. Message delivery is not available in
            this preview; nothing will be sent.
          </p>
          <div className="mt-8 space-y-5">
            <div className="flex gap-3">
              <MessageSquare className="mt-1 size-4 shrink-0 text-primary" />
              <p className="text-sm leading-6 text-muted-foreground">
                Looking for product details? Start with the{' '}
                <Link to="/docs" className="font-medium text-primary">
                  product guide
                </Link>{' '}
                or the{' '}
                <Link to="/#faq" className="font-medium text-primary">
                  FAQ
                </Link>
                .
              </p>
            </div>
            <div className="flex gap-3">
              <ShieldCheck className="mt-1 size-4 shrink-0 text-primary" />
              <p className="text-sm leading-6 text-muted-foreground">
                Form contents are not persisted or sent to a server. Read the{' '}
                <Link to="/privacy" className="font-medium text-primary">
                  draft Privacy Policy
                </Link>{' '}
                for the current scope.
              </p>
            </div>
          </div>
        </div>
        <Card className="p-6 sm:p-8">
          <form noValidate onSubmit={handleSubmit(setPreview)} className="space-y-5">
            <FormField id="contact-name" label="Name" required error={errors.name?.message}>
              <Input
                autoComplete="name"
                maxLength={100}
                placeholder="Your name"
                {...register('name')}
              />
            </FormField>
            <FormField id="contact-email" label="Email" required error={errors.email?.message}>
              <Input
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="you@example.com"
                {...register('email')}
              />
            </FormField>
            <FormField
              id="contact-subject"
              label="Subject"
              required
              error={errors.subject?.message}
            >
              <Input
                maxLength={120}
                placeholder="A question about team planning"
                {...register('subject')}
              />
            </FormField>
            <FormField
              id="contact-message"
              label="Message"
              required
              hint="Between 10 and 2,000 characters."
              error={errors.message?.message}
            >
              <Textarea
                maxLength={2000}
                placeholder="Tell us a little about your idea…"
                {...register('message')}
              />
            </FormField>
            <p className="-mt-2 text-right text-[10px] text-muted-foreground">
              {message?.length || 0} / 2,000
            </p>
            <Button type="submit" className="w-full">
              Preview message
              <ArrowRight />
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              Preview only. Your message is not sent.
            </p>
          </form>
        </Card>
      </div>
      <Modal
        open={Boolean(preview)}
        onOpenChange={(open) => {
          if (!open) setPreview(null)
        }}
        title="Your message preview"
        description="This message has not been sent."
        footer={<Button onClick={() => setPreview(null)}>Back to editing</Button>}
      >
        {preview && (
          <div className="space-y-4 text-sm">
            <h2 className="break-words font-semibold">{preview.subject}</h2>
            <p className="break-words font-medium">
              {preview.name}
              <span className="mt-1 block font-normal text-muted-foreground">{preview.email}</span>
            </p>
            <p className="whitespace-pre-wrap break-words rounded-lg bg-muted p-4 leading-6">
              {preview.message}
            </p>
          </div>
        )}
      </Modal>
    </PageContainer>
  )
}

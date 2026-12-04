import { Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge.jsx'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { ProductPreview } from '@/components/marketing/product-preview.jsx'
import { CtaSection } from '@/components/marketing/cta-section.jsx'
import { featureSections } from '@/constants/marketing.js'

export default function FeaturesPage() {
  return (
    <>
      <PageContainer className="pb-6 pt-14 sm:pt-18">
        <PageHeader
          eyebrow="The platform, in focus"
          title="Every part of delivery, connected."
          description="From a first product idea to a more informed sprint retrospective, keep the context close and the next step clear."
        />
        <Badge variant="outline">Planned capabilities · Illustrative interface previews</Badge>
      </PageContainer>
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {featureSections.map(
          ({ id, icon: Icon, eyebrow, title, description, points, preview }, index) => (
            <section
              key={id}
              id={id}
              tabIndex={-1}
              aria-labelledby={`${id}-title`}
              className="grid items-center gap-8 border-t py-12 outline-none sm:py-16 lg:grid-cols-2 lg:gap-14"
            >
              <div className={index % 2 ? 'lg:order-2' : undefined}>
                <span className="mb-5 inline-flex size-10 items-center justify-center rounded-xl bg-secondary">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                </span>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-primary">
                  {eyebrow}
                </p>
                <h2
                  id={`${id}-title`}
                  className="text-3xl font-semibold leading-tight tracking-tight"
                >
                  {title}
                </h2>
                <p className="mt-5 text-sm leading-7 text-muted-foreground">{description}</p>
                <ul className="mt-6 space-y-3">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm leading-6">
                      <Check className="mt-1 size-3.5 shrink-0 text-success" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
              <ProductPreview variant={preview} compact />
            </section>
          ),
        )}
      </div>
      <CtaSection
        title="Give your next idea a connected home."
        description="Explore the product direction, then take a look around the workspace interface."
      />
    </>
  )
}

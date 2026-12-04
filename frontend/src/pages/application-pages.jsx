import { Check, Monitor, Moon, Sparkles, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageContainer, PageHeader } from '@/components/common/page.jsx'
import { EmptyState } from '@/components/common/states.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { useTheme } from '@/hooks/use-theme.js'
import { cn } from '@/lib/utils.js'

export function ThemeOptions({ compact = false }) {
  const { theme, setTheme } = useTheme()
  return (
    <div
      role="group"
      aria-label="Theme options"
      className={cn('grid grid-cols-3 gap-3', compact && 'mt-6 gap-2')}
    >
      {[
        { value: 'light', label: 'Light', icon: Sun },
        { value: 'dark', label: 'Dark', icon: Moon },
        { value: 'system', label: 'System', icon: Monitor },
      ].map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={cn(
            'relative min-w-0 rounded-xl border bg-card p-4 text-left outline-none transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring',
            compact && 'p-3',
            theme === value && 'border-primary bg-secondary/30 ring-1 ring-primary/20',
          )}
        >
          <Icon className={cn('mb-3 size-5 text-muted-foreground', compact && 'size-4')} />
          <span className="text-xs font-medium">{label}</span>
          {theme === value && <Check className="absolute right-2 top-2 size-3 text-primary" />}
        </button>
      ))}
    </div>
  )
}

export function SettingsPage() {
  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Settings"
        description="Small choices that make your workspace feel more like you."
      />
      <Button asChild variant="outline" className="mb-6">
        <Link to="/app/settings/security">Password and security</Link>
      </Button>
      <Tabs defaultValue="appearance">
        <TabsList aria-label="Settings sections">
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>
        <TabsContent value="appearance">
          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-semibold">A theme for your day</h2>
            <p className="mb-6 mt-2 text-sm text-muted-foreground">
              Choose your preferred look. Your choice is remembered on this device.
            </p>
            <ThemeOptions />
            <div className="mt-7 border-t pt-5 text-xs leading-6 text-muted-foreground">
              System follows your device's appearance. Animations respect your device's
              reduced-motion preference.
            </div>
          </Card>
        </TabsContent>
        <TabsContent value="preferences">
          <EmptyState
            icon={Sparkles}
            title="Your workflow, your way."
            description="Personal workspace preferences will be available in a future release."
          />
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}

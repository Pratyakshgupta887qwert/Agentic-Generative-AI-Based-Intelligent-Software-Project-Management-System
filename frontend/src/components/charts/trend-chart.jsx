import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from 'recharts'

export function TrendChart({
  data,
  xKey = 'label',
  valueKey = 'value',
  label = 'Illustrative trend',
}) {
  const gradient = useId().replaceAll(':', '')
  return (
    <figure aria-label={label} className="min-w-0">
      <ResponsiveContainer
        width="100%"
        height={200}
        minWidth={0}
        initialDimension={{ width: 500, height: 200 }}
      >
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.22} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 3" />
          <XAxis
            dataKey={xKey}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 10 }}
            dy={8}
          />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              color: 'var(--foreground)',
              fontSize: 12,
            }}
          />
          <Area
            type="monotone"
            dataKey={valueKey}
            stroke="var(--primary)"
            strokeWidth={2}
            fill={`url(#${gradient})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        Illustrative design sample, not project metrics.
      </figcaption>
    </figure>
  )
}

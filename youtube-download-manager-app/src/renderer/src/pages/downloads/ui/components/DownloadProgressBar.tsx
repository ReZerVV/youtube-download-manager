import type { JSX } from 'react'

interface DownloadProgressBarProps {
  percent: number
}

export function DownloadProgressBar({ percent }: DownloadProgressBarProps): JSX.Element {
  const clampedPercent = Math.min(100, Math.max(0, percent))

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clampedPercent}
      className="h-2 w-full overflow-hidden rounded-full bg-muted"
    >
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-200"
        style={{ width: `${clampedPercent}%` }}
      />
    </div>
  )
}
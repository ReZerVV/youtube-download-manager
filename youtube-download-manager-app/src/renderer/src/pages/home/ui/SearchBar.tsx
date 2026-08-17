import type { JSX } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/shared/ui/components/ui/input'
import { Button } from '@/shared/ui/components/ui/button'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps): JSX.Element {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Поиск видео..."
        className="h-9 rounded-full pl-9 pr-9"
      />
      {value !== '' && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          onClick={() => onChange('')}
          aria-label="Очистить поиск"
        >
          <X className="size-3.5" />
        </Button>
      )}
    </div>
  )
}

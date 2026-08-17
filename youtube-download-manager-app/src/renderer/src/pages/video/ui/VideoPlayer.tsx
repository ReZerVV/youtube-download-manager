import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type JSX,
  type PointerEvent as ReactPointerEvent,
  type SyntheticEvent,
} from 'react'
import ReactPlayer from 'react-player'
import { Maximize, Minimize, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/shared/ui/lib/utils'

const VOLUME_STORAGE_KEY = 'video-player.volume'
const CONTROLS_HIDE_DELAY_MS = 3000

interface VideoPlayerProps {
  url: string
  autoPlay?: boolean
  startTime?: number
  onProgress?: (currentTime: number) => void
  onPause?: (currentTime: number) => void
  onEnded?: (finalDuration: number) => void
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) seconds = 0
  const whole = Math.floor(seconds)
  const hours = Math.floor(whole / 3600)
  const minutes = Math.floor((whole % 3600) / 60)
  const secs = whole % 60
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export function VideoPlayer({
  url,
  autoPlay = true,
  startTime = 0,
  onProgress,
  onPause,
  onEnded,
}: VideoPlayerProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<HTMLVideoElement | null>(null)
  const seekBarRef = useRef<HTMLDivElement>(null)
  const hideTimerRef = useRef<number | null>(null)
  const seekingRef = useRef(false)

  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [played, setPlayed] = useState(0)
  const [volume, setVolume] = useState(() => {
    const stored = localStorage.getItem(VOLUME_STORAGE_KEY)
    const parsed = stored === null ? 1 : Number(stored)
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : 1
  })
  const [muted, setMuted] = useState(false)
  const [hoverFraction, setHoverFraction] = useState(0)
  const [hoverTime, setHoverTime] = useState<number | null>(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)

  useEffect(() => {
    localStorage.setItem(VOLUME_STORAGE_KEY, String(volume))
  }, [volume])

  useEffect(() => {
    function handleFullscreenChange(): void {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current)
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [])

  const setSeekingState = useCallback((value: boolean): void => {
    seekingRef.current = value
  }, [])

  const scheduleHide = useCallback((): void => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current)
      hideTimerRef.current = null
    }
    if (playing && !seekingRef.current) {
      hideTimerRef.current = window.setTimeout(() => setControlsVisible(false), CONTROLS_HIDE_DELAY_MS)
    }
  }, [playing])

  const notifyPointerActivity = useCallback((): void => {
    if (seekingRef.current) return
    setControlsVisible(true)
    scheduleHide()
  }, [scheduleHide])

  const togglePlay = useCallback((): void => {
    setPlaying((previous) => !previous)
  }, [])

  const toggleMute = useCallback((): void => {
    setMuted((previous) => !previous)
  }, [])

  const handleVolumeChange = useCallback((event: SyntheticEvent<HTMLInputElement>): void => {
    const next = Number(event.currentTarget.value)
    setVolume(next)
    if (next > 0) setMuted(false)
  }, [])

  const toggleFullscreen = useCallback((): void => {
    if (document.fullscreenElement) {
      void document.exitFullscreen()
      return
    }
    void containerRef.current?.requestFullscreen?.()
  }, [])

  const fractionFromClientX = useCallback((clientX: number): number => {
    const element = seekBarRef.current
    if (!element) return 0
    const rect = element.getBoundingClientRect()
    if (rect.width === 0) return 0
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  }, [])

  const syncHover = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const fraction = fractionFromClientX(event.clientX)
      setHoverFraction(fraction)
      const nextTime = duration > 0 ? fraction * duration : 0
      setHoverTime(Number.isFinite(nextTime) ? nextTime : null)
    },
    [duration, fractionFromClientX],
  )

  const handleSeekPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const fraction = fractionFromClientX(event.clientX)
      setPlayed(fraction)
      setSeekingState(true)
      setControlsVisible(true)
      event.currentTarget.setPointerCapture(event.pointerId)
      syncHover(event)
    },
    [fractionFromClientX, setSeekingState, syncHover],
  )

  const handleSeekPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const fraction = fractionFromClientX(event.clientX)
      if (seekingRef.current) {
        setPlayed(fraction)
        const video = playerRef.current
        if (video && duration > 0) {
          video.currentTime = fraction * duration
        }
      }
      syncHover(event)
    },
    [duration, fractionFromClientX, syncHover],
  )

  const handleSeekPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      const fraction = fractionFromClientX(event.clientX)
      setSeekingState(false)
      setPlayed(fraction)
      setHoverTime(null)
      const video = playerRef.current
      if (video && duration > 0) {
        video.currentTime = fraction * duration
      }
      setControlsVisible(true)
      scheduleHide()
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    },
    [duration, fractionFromClientX, scheduleHide, setSeekingState],
  )

  const handleSeekPointerCancel = useCallback((): void => {
    setSeekingState(false)
  }, [setSeekingState])

  const handleSeekMouseLeave = useCallback((): void => {
    if (!seekingRef.current) setHoverTime(null)
  }, [])

  const handleReady = useCallback((): void => {
    const video = playerRef.current
    if (video && startTime > 0) {
      const duration = Number.isFinite(video.duration) ? video.duration : 0
      const resumeTime = duration > 0 && startTime >= duration ? 0 : startTime
      if (resumeTime > 0) video.currentTime = resumeTime
    }
    if (autoPlay) setPlaying(true)
  }, [autoPlay, startTime])

  const handlePlay = useCallback((): void => {
    setPlaying(true)
    setControlsVisible(true)
    scheduleHide()
  }, [scheduleHide])

  const handlePause = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>): void => {
      setPlaying(false)
      setControlsVisible(true)
      onPause?.(event.currentTarget.currentTime)
    },
    [onPause],
  )

  const handleEnded = useCallback((): void => {
    setPlaying(false)
    setControlsVisible(true)
    const video = playerRef.current
    const finalDuration = video && Number.isFinite(video.duration) ? video.duration : duration
    onEnded?.(finalDuration)
  }, [duration, onEnded])

  const handleLoadedMetadata = useCallback((event: SyntheticEvent<HTMLVideoElement>): void => {
    const next = event.currentTarget.duration
    setDuration(Number.isFinite(next) ? next : 0)
  }, [])

  const handleTimeUpdate = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>): void => {
      const video = event.currentTarget
      setCurrentTime(video.currentTime)
      if (!seekingRef.current) {
        setPlayed(video.currentTime / (duration > 0 ? duration : 1))
      }
      onProgress?.(video.currentTime)
    },
    [duration, onProgress],
  )

  const handleSeeked = useCallback(
    (event: SyntheticEvent<HTMLVideoElement>): void => {
      const video = event.currentTarget
      setCurrentTime(video.currentTime)
      setPlayed(video.currentTime / (duration > 0 ? duration : 1))
      onProgress?.(video.currentTime)
    },
    [duration, onProgress],
  )

  const displayPlayed = Math.min(1, Math.max(0, played))
  const sliderValue = muted ? 0 : volume

  return (
    <div
      ref={containerRef}
      className="video-player relative aspect-video w-full select-none overflow-hidden rounded-lg bg-black"
      onMouseMove={notifyPointerActivity}
      onMouseLeave={() => {
        if (playing && !seekingRef.current) setControlsVisible(false)
      }}
    >
      <ReactPlayer
        ref={playerRef}
        src={url}
        className="video-player__video"
        width="100%"
        height="100%"
        playing={playing}
        volume={volume}
        muted={muted}
        preload="auto"
        playsInline
        onReady={handleReady}
        onPlay={handlePlay}
        onPause={handlePause}
        onEnded={handleEnded}
        onLoadedMetadata={handleLoadedMetadata}
        onDurationChange={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onSeeked={handleSeeked}
        onError={() => setPlaying(false)}
      />

      <button
        type="button"
        aria-label={playing ? 'Пауза' : 'Воспроизвести'}
        className="absolute inset-0 z-10 h-full w-full cursor-pointer"
        onClick={togglePlay}
      />

      <div
        className={cn(
          'pointer-events-none absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200',
          playing ? 'opacity-0' : 'opacity-100',
        )}
      >
        <div className="rounded-full bg-black/70 p-5">
          <Play className="h-12 w-12 fill-white text-white" />
        </div>
      </div>

      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent pb-1 transition-opacity duration-200',
          controlsVisible ? 'opacity-100' : 'opacity-0',
        )}
      >
        <div className={cn('flex items-center gap-4 px-4 pt-8', controlsVisible && 'pointer-events-auto')}>
          <div
            ref={seekBarRef}
            className="group/seek relative flex h-4 w-full cursor-pointer items-center"
            onPointerDown={handleSeekPointerDown}
            onPointerMove={handleSeekPointerMove}
            onPointerUp={handleSeekPointerUp}
            onPointerCancel={handleSeekPointerCancel}
            onMouseLeave={handleSeekMouseLeave}
            role="slider"
            aria-label="Перемотка видео"
            aria-valuemin={0}
            aria-valuemax={Math.floor(duration)}
            aria-valuenow={Math.floor(currentTime)}
          >
            {hoverTime !== null && (
              <div
                className="pointer-events-none absolute -top-9 rounded bg-black/90 px-1.5 py-0.5 text-xs font-medium tabular-nums text-white"
                style={{ left: `${hoverFraction * 100}%`, transform: 'translateX(-50%)' }}
              >
                {formatTime(hoverTime)}
              </div>
            )}
            <div className="relative h-1 w-full rounded-full bg-white/25">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-white"
                style={{ width: `${displayPlayed * 100}%` }}
              />
              <div
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 transition-opacity group-hover/seek:opacity-100"
                style={{ left: `${displayPlayed * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className={cn('flex items-center px-2 pb-1', controlsVisible && 'pointer-events-auto')}>
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Пауза' : 'Воспроизвести'}
            className="rounded-full p-2 text-white transition-colors hover:bg-white/15"
          >
            {playing ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current" />}
          </button>

          <div className="group/volume flex items-center rounded-full">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Включить звук' : 'Выключить звук'}
              className="rounded-full p-2 text-white transition-colors hover:bg-white/15"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-5 w-5" />
              ) : volume < 0.5 ? (
                <Volume1 className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={sliderValue}
              onChange={handleVolumeChange}
              aria-label="Громкость"
              className="h-1 w-0 cursor-pointer accent-white opacity-0 transition-all duration-200 group-hover/volume:w-20 group-hover/volume:opacity-100"
            />
          </div>

          <span className="px-2 text-sm font-medium tabular-nums text-white">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>

          <div className="flex-1" />

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Выйти из полноэкранного режима' : 'Во весь экран'}
            className="rounded-full p-2 text-white transition-colors hover:bg-white/15"
          >
            {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </div>
  )
}
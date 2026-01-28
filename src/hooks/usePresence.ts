'use client'

/**
 * usePresence hook - Client-side presence management
 * FR29: 온라인/오프라인 상태 감지
 * FR30: 5분 비활성 시 AWAY 자동 전환
 * FR31: 실시간 상태 변경 반영
 */

import { useEffect, useRef, useCallback } from 'react'
import { useAtom } from '@effect-atom/atom-react'
import { presenceMapAtom, currentUserAtom } from '@/atoms'
import type { Status } from '@/types'

const AWAY_TIMEOUT_MS = 5 * 60 * 1000 // 5 minutes
const PRESENCE_SYNC_INTERVAL_MS = 30 * 1000 // 30 seconds
const ACTIVITY_EVENTS = ['mousemove', 'keydown', 'mousedown', 'touchstart', 'scroll']

interface UsePresenceOptions {
  enabled?: boolean
}

export function usePresence({ enabled = true }: UsePresenceOptions = {}) {
  const [, setPresenceMap] = useAtom(presenceMapAtom)
  const [currentUser] = useAtom(currentUserAtom)

  const lastActivityRef = useRef<number>(Date.now())
  const currentStatusRef = useRef<Status>('ONLINE')
  const awayTimerRef = useRef<NodeJS.Timeout | null>(null)
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Update presence on server
  const updatePresence = useCallback(
    async (status: Status) => {
      if (!currentUser?.id) return

      try {
        const response = await fetch('/api/presence', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        })

        if (response.ok) {
          currentStatusRef.current = status
          // Update local state
          setPresenceMap((prev) => {
            const newMap = new Map(prev)
            newMap.set(currentUser.id, status)
            return newMap
          })
        }
      } catch (error) {
        console.error('Failed to update presence:', error)
      }
    },
    [currentUser?.id, setPresenceMap]
  )

  // Fetch all presences from server
  const fetchPresences = useCallback(async () => {
    try {
      const response = await fetch('/api/presence')
      const data = await response.json()

      if (data.success && data.presences) {
        setPresenceMap(() => {
          const newMap = new Map<string, Status>()
          for (const [userId, presence] of Object.entries(data.presences)) {
            newMap.set(userId, (presence as { status: Status }).status)
          }
          return newMap
        })
      }
    } catch (error) {
      console.error('Failed to fetch presences:', error)
    }
  }, [setPresenceMap])

  // Handle user activity
  const handleActivity = useCallback(() => {
    lastActivityRef.current = Date.now()

    // If currently AWAY, go back to ONLINE
    if (currentStatusRef.current === 'AWAY') {
      updatePresence('ONLINE')
    }

    // Reset away timer
    if (awayTimerRef.current) {
      clearTimeout(awayTimerRef.current)
    }

    awayTimerRef.current = setTimeout(() => {
      // Check if still no activity
      const timeSinceLastActivity = Date.now() - lastActivityRef.current
      if (timeSinceLastActivity >= AWAY_TIMEOUT_MS) {
        updatePresence('AWAY')
      }
    }, AWAY_TIMEOUT_MS)
  }, [updatePresence])

  // Handle page visibility changes
  const handleVisibilityChange = useCallback(() => {
    if (document.hidden) {
      // Page is hidden - start away timer immediately
      awayTimerRef.current = setTimeout(() => {
        updatePresence('AWAY')
      }, AWAY_TIMEOUT_MS)
    } else {
      // Page is visible - go back to ONLINE
      handleActivity()
    }
  }, [handleActivity, updatePresence])

  // Handle page unload
  const handleBeforeUnload = useCallback(() => {
    // Use sendBeacon for reliable delivery on page close
    if (currentUser?.id) {
      navigator.sendBeacon(
        '/api/presence',
        JSON.stringify({ status: 'OFFLINE' })
      )
    }
  }, [currentUser?.id])

  // Setup effect
  useEffect(() => {
    if (!enabled || !currentUser?.id) return

    // Initial setup - mark as ONLINE
    updatePresence('ONLINE')
    fetchPresences()

    // Setup activity listeners
    ACTIVITY_EVENTS.forEach((event) => {
      document.addEventListener(event, handleActivity, { passive: true })
    })

    // Setup visibility change listener
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Setup beforeunload listener
    window.addEventListener('beforeunload', handleBeforeUnload)

    // Setup periodic presence sync
    syncIntervalRef.current = setInterval(() => {
      fetchPresences()
    }, PRESENCE_SYNC_INTERVAL_MS)

    // Start initial away timer
    handleActivity()

    return () => {
      // Cleanup
      ACTIVITY_EVENTS.forEach((event) => {
        document.removeEventListener(event, handleActivity)
      })
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.addEventListener('beforeunload', handleBeforeUnload)

      if (awayTimerRef.current) {
        clearTimeout(awayTimerRef.current)
      }
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current)
      }

      // Mark as offline on unmount
      updatePresence('OFFLINE')
    }
  }, [
    enabled,
    currentUser?.id,
    updatePresence,
    fetchPresences,
    handleActivity,
    handleVisibilityChange,
    handleBeforeUnload,
  ])

  return {
    updatePresence,
    fetchPresences,
  }
}

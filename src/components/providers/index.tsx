'use client'

/**
 * Combined providers wrapper
 */

import type { ReactNode } from 'react'
import { SessionProvider } from './SessionProvider'

interface Props {
  children: ReactNode
}

export function Providers({ children }: Props) {
  return <SessionProvider>{children}</SessionProvider>
}

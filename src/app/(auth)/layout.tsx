/**
 * Auth Layout - wraps login and signup pages
 */

import { Suspense } from 'react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      {children}
    </Suspense>
  )
}

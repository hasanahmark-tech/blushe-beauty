import { NextRequest, NextResponse } from 'next/server'

/**
 * Next.js 16 proxy entrypoint.
 * Authentication checks stay server-side in protected pages and API routes.
 */
export function proxy(request: NextRequest) {
  return NextResponse.next({ request })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

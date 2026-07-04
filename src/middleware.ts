export { default } from "next-auth/middleware"

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - /login
     * - /register
     * - /api/auth (NextAuth routes)
     * - /_next (Next.js internals)
     * - /favicon.ico
     * - Static files
     */
    "/((?!login|register|api/auth|_next|favicon.ico).*)",
  ],
}

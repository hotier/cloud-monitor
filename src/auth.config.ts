import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isOnAuthPage = nextUrl.pathname.startsWith("/auth")
      const isPublicRoute = nextUrl.pathname === "/"

      if (isOnAuthPage) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/", nextUrl))
        }
        return true
      }

      if (!isLoggedIn && !isPublicRoute) {
        return Response.redirect(new URL("/auth/signin", nextUrl))
      }

      return true
    },
  },
  providers: [],
} satisfies NextAuthConfig

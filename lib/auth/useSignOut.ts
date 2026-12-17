"use client"

import { useRouter } from "next/navigation"
import { useCallback } from "react"
import { useLogoutMutation } from "./rtk"

export function useSignOut(redirectTo = "/") {
  const router = useRouter()
  const [logout, { isLoading }] = useLogoutMutation()

  const signOut = useCallback(async () => {
    try {
      await logout().unwrap()
    } catch (error) {
      console.error("Sign-out request failed.", error)
    } finally {
      window.localStorage.removeItem("restub_email")
      router.push(redirectTo)
      router.refresh()
    }
  }, [logout, redirectTo, router])

  return { signOut, isSigningOut: isLoading }
}

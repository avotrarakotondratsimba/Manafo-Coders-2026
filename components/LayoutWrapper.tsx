"use client"

import { usePathname } from "next/navigation"
import Navbar from "./Navbar"
import Footer from "./Footer"

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isLoginPage = pathname === "/login"
  const isProfilePage = pathname === "/profile"
  const isResetPasswordPage = pathname === "/reset-password"

  if (isLoginPage || isProfilePage || isResetPasswordPage) {
    return <>{children}</>
  }

  return (
    <>
      <Navbar />
      <main>
        {children}
      </main>
      {/* <Footer /> */}
    </>
  )
}
import "./globals.css"
import { Providers } from "@/components/providers.jsx"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata = {
  title: "CredWise - Credit Health Monitor",
  description: "Monitor and improve your credit health with CredWise",
  generator: "v0.app",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}



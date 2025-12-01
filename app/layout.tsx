import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

import { createClient } from '@/lib/supabase/server'
import { AuthProvider } from '@/components/providers/AuthProvider'
import { ConditionalLayout } from '@/components/ConditionalLayout'
import { QueryProvider } from "@/components/providers/QueryProvider";

export const metadata: Metadata = {
  title: "Clean Funnels",
  description: "Clean Funnels Application",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Middleware handles redirects for protected routes
  // ConditionalLayout handles rendering Sidebar only for authenticated, non-auth pages

  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <QueryProvider>
            <ConditionalLayout user={user}>
              {children}
              <Toaster position="top-right"/>
            </ConditionalLayout>
          </QueryProvider>
        </AuthProvider>
      </body>
    </html>
  );
}


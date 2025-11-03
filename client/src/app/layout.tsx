import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import AuthStatus from "./students/_components/AuthStatus";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Student Profiles",
  description: "Manage student profiles with create, edit, view, and list flows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-slate-50 text-slate-900 antialiased`}
      >
        <div className="min-h-screen">
          <header className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link href="/students" className="text-xl font-semibold text-slate-900">
                Student Profiles
              </Link>
              <nav className="flex items-center gap-4 text-sm font-medium">
                <Link
                  href="/students"
                  className="rounded-md px-3 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  List
                </Link>
                <Link
                  href="/students/new"
                  className="rounded-md bg-slate-900 px-3 py-2 text-white transition hover:bg-slate-700"
                >
                  Create Profile
                </Link>
                <AuthStatus />
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
        </div>
      </body>
    </html>
  );
}

import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";

export const metadata: Metadata = {
  title: { default: "OAuth Runway: get your OAuth app ready to launch", template: "%s | OAuth Runway" },
  description: "Look up an app and see how to set up your own OAuth app, how long approval takes, and what to do next.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="md:flex">
          <Sidebar />
          <div className="relative min-w-0 grow">
            <main className="mx-auto max-w-5xl px-5 pb-20 pt-8 sm:px-8">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

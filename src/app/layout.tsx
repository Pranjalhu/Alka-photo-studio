import './globals.css';

// Only the admin panel uses React. Public pages are plain HTML (src/lib/site).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

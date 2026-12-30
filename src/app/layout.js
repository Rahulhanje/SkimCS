import "./globals.css";

export const metadata = {
  title: "SkimCS — Interactive LLD, HLD, DSA & CS Fundamentals",
  description:
    "Visual interview preparation workbench covering 88 chapters across LLD, HLD, DSA Patterns (162 LeetCode), DBMS, OS, and Computer Networks.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

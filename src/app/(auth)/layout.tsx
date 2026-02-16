import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-white px-4">
      {/* Colored accent bar at the top -- LEGO brick colors */}
      <div className="fixed top-0 left-0 right-0 flex h-1.5">
        <div className="flex-1 bg-red-500" />
        <div className="flex-1 bg-yellow-400" />
        <div className="flex-1 bg-blue-500" />
        <div className="flex-1 bg-green-500" />
      </div>

      {/* Logo / Wordmark */}
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-2xl font-bold tracking-tight"
      >
        <span className="text-red-500">Brick</span>
        <span className="text-foreground">Forge</span>
      </Link>

      {/* Auth card container */}
      {children}
    </div>
  );
}

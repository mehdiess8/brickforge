import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-yellow-50 to-white">
      <main className="flex flex-col items-center gap-8 px-6 text-center">
        {/* Logo / Brand */}
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            <div className="h-8 w-8 rounded-lg bg-red-500 shadow-md" />
            <div className="h-8 w-8 rounded-lg bg-blue-500 shadow-md" />
            <div className="h-8 w-8 rounded-lg bg-yellow-400 shadow-md" />
            <div className="h-8 w-8 rounded-lg bg-green-500 shadow-md" />
          </div>
        </div>

        <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          Brick<span className="text-red-500">Forge</span>
        </h1>

        <p className="max-w-md text-xl leading-relaxed text-gray-600">
          Turn your imagination into buildable LEGO instructions.
          Describe it, see it, build it.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-full bg-red-500 px-8 text-lg font-semibold text-white shadow-lg transition-all hover:bg-red-600 hover:shadow-xl active:scale-95"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-full border-2 border-gray-200 bg-white px-8 text-lg font-semibold text-gray-700 shadow-sm transition-all hover:border-gray-300 hover:shadow-md active:scale-95"
          >
            Sign In
          </Link>
        </div>

        {/* Fun decorative bricks */}
        <div className="mt-12 flex gap-2 opacity-30">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-4 w-4 rounded-sm"
              style={{
                backgroundColor: ["#EF4444", "#3B82F6", "#FACC15", "#22C55E", "#A855F7", "#F97316"][i % 6],
              }}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

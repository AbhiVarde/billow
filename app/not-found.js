export default function Simple404() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center space-y-3">
        <h1 className="text-5xl font-semibold">404</h1>

        <p>This page could not be found.</p>

        <p className="text-xs">
          The requested URL was not found on this server.
        </p>

        <a href="/" className="text-sm underline">
          Home
        </a>
      </div>
    </div>
  );
}

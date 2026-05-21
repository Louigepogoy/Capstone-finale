export function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="mt-4 rounded-lg border border-red-900 bg-red-950/50 p-4 text-red-300">
      <p className="font-medium">{message}</p>
      <p className="mt-2 text-sm text-red-400/80">
        Make sure the backend is running: <code className="text-red-200">cd backend &amp;&amp; npm run dev</code>
      </p>
    </div>
  );
}

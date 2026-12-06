export function Loading() {
  return (
    <>
      <div className="h-14 border-b border-line" />
      <main className="mx-auto w-full max-w-3xl space-y-5 px-5 py-8">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-line" />
        <div className="card h-40 animate-pulse" />
        <div className="card h-28 animate-pulse" />
      </main>
    </>
  );
}

'use client';

// Shown when a page cannot be built, for example while the database is unreachable. The text is
// fixed because the editable text lives in that database.
export default function ErrorPage() {
  return (
    <main className="container-page grid min-h-svh content-center justify-items-start gap-6">
      <title>This page could not be loaded</title>
      <h1 className="t-h1">This page could not be loaded.</h1>
      <p className="t-lead">Please try again in a moment.</p>
      <button type="button" className="btn" onClick={() => window.location.reload()}>Try again</button>
    </main>
  );
}

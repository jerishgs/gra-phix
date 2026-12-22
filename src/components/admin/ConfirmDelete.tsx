'use client';

// Confirms before submitting a delete form. The action itself is still checked on the server.
export default function ConfirmDelete({ action, message, children }: { action: (formData: FormData) => Promise<void>; message: string; children: React.ReactNode }) {
  return (
    <form action={action} onSubmit={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      <button type="submit" className="rounded-md border border-accent px-4 py-2 text-sm font-semibold text-accent">{children}</button>
    </form>
  );
}

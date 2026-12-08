/** Gentle fade-in on every navigation. Pure CSS, so it costs no JavaScript. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>
}

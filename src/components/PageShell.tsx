import PageLogo from './PageLogo'

export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh max-w-lg mx-auto">
      <main className="px-4 py-4 overflow-x-hidden min-h-dvh">
        <PageLogo />
        {children}
      </main>
    </div>
  )
}

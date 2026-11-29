import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">404 - Halaman tidak ditemukan</h1>
      <Link to="/app" className="mt-3 inline-block underline">Kembali ke Dashboard</Link>
    </div>
  )
}

import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div><p className="text-5xl font-bold text-teal-700">404</p><h1 className="text-xl font-semibold mt-2">Page not found</h1><p className="text-slate-500 mt-1">The page you are looking for does not exist.</p><Link to="/" className="btn-primary mt-5">Back to home</Link></div>
    </div>
  );
}

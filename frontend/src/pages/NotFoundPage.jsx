import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import Button from '../components/Button';

const NotFoundPage = () => {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#070B14] px-4 text-center">
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-blue-600/15 blur-[110px]"
        aria-hidden="true"
      />
      <div className="relative z-10 max-w-md">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-500/10 text-blue-400">
          <Compass className="h-7 w-7" />
        </div>
        <p className="font-display text-6xl font-extrabold tracking-tight text-blue-500">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/">
            <Button variant="primary" size="md">
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" size="md">
              Organizer Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;

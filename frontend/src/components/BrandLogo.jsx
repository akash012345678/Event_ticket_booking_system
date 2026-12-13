import { Link } from 'react-router-dom';

const BrandLogo = ({ to = '/', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} flex items-center justify-center rounded-md bg-[#1DCBBD] text-[#25130A] transition-transform duration-200 group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            d="M4 6.5L12 18.5L20 6.5"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="7" r="2" fill="#25130A" />
        </svg>
      </div>
      <span
        className={`${textSize} font-display font-semibold tracking-tight text-[#D6D8D0]`}
      >
        Venue<span className="text-[#1DCBBD]">Flow</span>
      </span>
    </Link>
  );
};

export default BrandLogo;

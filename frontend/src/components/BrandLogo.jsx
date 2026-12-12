import { Link } from 'react-router-dom';

const BrandLogo = ({ to = '/', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconSize} rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 p-0.5 shadow-lg shadow-blue-600/25 transition-transform duration-200 group-hover:scale-105`}
      >
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#0B1120]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-blue-400"
            aria-hidden="true"
          >
            <path
              d="M4 7.5L12 3L20 7.5V16.5L12 21L4 16.5V7.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 10L12 15L15.5 10"
              stroke="#60A5FA"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <span className={`${textSize} font-display font-bold tracking-tight text-white`}>
        Venue<span className="text-blue-400">Flow</span>
      </span>
    </Link>
  );
};

export default BrandLogo;

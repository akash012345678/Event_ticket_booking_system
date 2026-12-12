const LoadingSkeleton = ({ rows = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-12 w-full animate-pulse rounded-xl bg-slate-800/60"
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;

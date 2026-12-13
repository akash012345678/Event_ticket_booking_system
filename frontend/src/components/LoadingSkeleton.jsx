const LoadingSkeleton = ({ rows = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-11 w-full animate-pulse rounded-lg bg-[#6A513A]/30"
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;

const LoadingSkeleton = ({ rows = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="h-11 w-full animate-pulse rounded-lg bg-[#17191C]/80"
        />
      ))}
    </div>
  );
};

export default LoadingSkeleton;

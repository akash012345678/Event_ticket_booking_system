const Card = ({ children, className = '', hover = false }) => {
  return (
    <div
      className={`rounded-2xl border border-slate-800/80 bg-[#0D1425]/90 backdrop-blur-sm ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-950/50'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;

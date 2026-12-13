const Card = ({ children, className = '', hover = false }) => {
  return (
    <div
      className={`rounded-xl border border-[#95856D]/25 bg-[#442A19]/75 ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1DCBBD]/55'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;

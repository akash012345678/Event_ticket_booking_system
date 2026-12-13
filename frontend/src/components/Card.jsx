const Card = ({ children, className = '', hover = false }) => {
  return (
    <div
      className={`rounded-xl border border-[#DADADA] bg-[#FFFFFF] ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#101113]'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;

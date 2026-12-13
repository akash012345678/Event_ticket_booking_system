const Card = ({ children, className = '', hover = false }) => {
  return (
    <div
      className={`rounded-xl border border-[#929DA7]/15 bg-[#292D32] ${
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF4B32]/45'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;

const VARIANTS = {
  primary:
    'bg-[#FF4B32] text-[#F5F3EF] hover:bg-[#E54029] active:scale-[0.98] border border-[#FF4B32]',
  secondary:
    'bg-[#292D32] text-[#F5F3EF] hover:bg-[#32373E] active:scale-[0.98] border border-[#929DA7]/25',
  outline:
    'bg-transparent text-[#F5F3EF] hover:bg-[#292D32] active:scale-[0.98] border border-[#929DA7]/35',
  ghost:
    'bg-transparent text-[#929DA7] hover:text-[#F5F3EF] hover:bg-[#292D32]/70 active:scale-[0.98]',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-lg',
  lg: 'px-6 py-3 text-sm rounded-lg',
};

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) => {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

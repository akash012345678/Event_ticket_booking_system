const VARIANTS = {
  primary:
    'bg-[#FF4B32] text-[#FFFFFF] hover:bg-[#E54029] active:scale-[0.98] border border-[#FF4B32]',
  secondary:
    'bg-[#101113] text-[#FFFFFF] hover:bg-[#27292E] active:scale-[0.98] border border-[#101113]',
  outline:
    'bg-transparent text-[#101113] hover:bg-[#101113] hover:text-[#FFFFFF] active:scale-[0.98] border border-[#101113]',
  ghost:
    'bg-transparent text-[#777777] hover:text-[#101113] hover:bg-[#101113]/5 active:scale-[0.98]',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-full',
  md: 'px-5 py-2.5 text-sm rounded-full',
  lg: 'px-7 py-3.5 text-sm rounded-full',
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
      className={`inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

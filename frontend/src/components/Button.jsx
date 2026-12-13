const VARIANTS = {
  primary:
    'bg-[#1DCBBD] text-[#25130A] hover:bg-[#289075] hover:text-[#D6D8D0] active:scale-[0.98] border border-[#1DCBBD]',
  secondary:
    'bg-[#442A19] text-[#D6D8D0] hover:bg-[#6A513A] active:scale-[0.98] border border-[#95856D]/40',
  outline:
    'bg-transparent text-[#D6D8D0] hover:bg-[#442A19] active:scale-[0.98] border border-[#95856D]/60',
  ghost:
    'bg-transparent text-[#95856D] hover:text-[#D6D8D0] hover:bg-[#442A19]/60 active:scale-[0.98]',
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
      className={`inline-flex items-center justify-center gap-2 font-semibold tracking-tight transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

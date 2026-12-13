import Button from './Button';

const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DADADA] bg-[#F3F3F1] px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[#DADADA] bg-[#FFFFFF] text-[#FF4B32]">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3 className="font-display text-base font-bold text-[#101113]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-[#777777]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
      {!action && actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;

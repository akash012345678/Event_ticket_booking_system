import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CalendarDays } from 'lucide-react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import LoadingSkeleton from '../components/LoadingSkeleton';

describe('Shared UI Components', () => {
  it('renders Button, handles clicks, and respects disabled state', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { rerender } = render(<Button onClick={onClick}>Book Ticket</Button>);
    const btn = screen.getByRole('button', { name: /book ticket/i });
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button onClick={onClick} disabled>
        Book Ticket
      </Button>
    );
    expect(btn).toBeDisabled();
    await user.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders Badge variants with visible text', () => {
    const { rerender } = render(<Badge variant="confirmed">confirmed</Badge>);
    expect(screen.getByText('confirmed')).toBeInTheDocument();

    rerender(<Badge variant="cancelled">cancelled</Badge>);
    expect(screen.getByText('cancelled')).toBeInTheDocument();

    rerender(<Badge variant="published">organizer</Badge>);
    expect(screen.getByText('organizer')).toBeInTheDocument();
  });

  it('renders LoadingSkeleton with accessible busy state and requested rows', () => {
    render(<LoadingSkeleton rows={4} />);
    const region = screen.getByLabelText(/loading/i);
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(region.children).toHaveLength(4);
  });

  it('renders EmptyState and triggers action callback', async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <EmptyState
        icon={CalendarDays}
        title="No events found"
        description="Try adjusting your filters."
        actionLabel="Reset Filters"
        onAction={onAction}
      />
    );

    expect(screen.getByText('No events found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your filters.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('handles ConfirmModal open/close/confirm interactions', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();

    const { rerender } = render(
      <ConfirmModal
        open={false}
        title="Cancel Booking"
        message="Are you sure?"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <ConfirmModal
        open
        title="Cancel Booking"
        message="Are you sure you want to cancel?"
        confirmLabel="Yes, Cancel"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to cancel?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /yes, cancel/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MyBookingsPage from '../pages/MyBookingsPage';
import * as bookingService from '../services/bookingService';

vi.mock('../services/bookingService', () => ({
  fetchMyBookings: vi.fn(),
  cancelBooking: vi.fn(),
}));

const sampleBookings = [
  {
    _id: 'bk-conf',
    bookingReference: 'VF-CONF-0001',
    quantity: 2,
    totalAmount: 200,
    status: 'confirmed',
    event: {
      _id: 'evt-1',
      name: 'Indie Rock Night',
      date: '2027-10-05T19:00:00.000Z',
      venue: 'Metro Hall',
    },
  },
  {
    _id: 'bk-canc',
    bookingReference: 'VF-CANC-0002',
    quantity: 1,
    totalAmount: 50,
    status: 'cancelled',
    event: {
      _id: 'evt-2',
      name: 'Workshop Basics',
      date: '2027-11-12T10:00:00.000Z',
      venue: 'Studio 4',
    },
  },
];

describe('My Bookings Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays booking records and shows cancel button only for confirmed bookings', async () => {
    bookingService.fetchMyBookings.mockResolvedValue({ bookings: sampleBookings });

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('VF-CONF-0001')).toBeInTheDocument();
    expect(screen.getByText('VF-CANC-0002')).toBeInTheDocument();
    expect(screen.getByText('Indie Rock Night')).toBeInTheDocument();
    expect(screen.getByText('Workshop Basics')).toBeInTheDocument();

    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);
  });

  it('requires confirmation before cancelling a booking and updates status', async () => {
    const user = userEvent.setup();
    bookingService.fetchMyBookings.mockResolvedValue({ bookings: sampleBookings });
    bookingService.cancelBooking.mockResolvedValue({
      booking: { ...sampleBookings[0], status: 'cancelled' },
    });

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    await screen.findByText('VF-CONF-0001');
    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(bookingService.cancelBooking).not.toHaveBeenCalled();

    const confirmBtns = screen.getByRole('dialog').querySelectorAll('button');
    await user.click(confirmBtns[confirmBtns.length - 1]);

    await waitFor(() => {
      expect(bookingService.cancelBooking).toHaveBeenCalledWith('bk-conf');
    });
    expect(await screen.findByRole('status')).toHaveTextContent(
      /VF-CONF-0001 cancelled/i
    );
  });

  it('displays error banner when cancellation fails', async () => {
    const user = userEvent.setup();
    bookingService.fetchMyBookings.mockResolvedValue({ bookings: sampleBookings });
    bookingService.cancelBooking.mockRejectedValue({
      response: { data: { message: 'Booking is already cancelled.' } },
    });

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>
    );

    await screen.findByText('VF-CONF-0001');
    await user.click(screen.getByRole('button', { name: /cancel booking/i }));
    const dialog = screen.getByRole('dialog');
    const confirmBtns = dialog.querySelectorAll('button');
    await user.click(confirmBtns[confirmBtns.length - 1]);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Booking is already cancelled.'
    );
  });
});

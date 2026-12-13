import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../context/authContextInstance';
import EventDetailsPage from '../pages/EventDetailsPage';
import * as bookingService from '../services/bookingService';
import * as eventService from '../services/eventService';

vi.mock('../services/eventService', () => ({
  fetchEventById: vi.fn(),
  deleteEvent: vi.fn(),
}));

vi.mock('../services/bookingService', () => ({
  createBooking: vi.fn(),
}));

const attendeeUser = {
  id: 'att-1',
  name: 'Jordan Attendee',
  email: 'jordan@example.com',
  role: 'attendee',
};

const baseEvent = {
  _id: 'evt-10',
  eventCode: 'VF-LIVE-10',
  name: 'Symphony Under Stars',
  description: 'A dramatic evening orchestra performance.',
  venue: 'City Amphitheater',
  category: 'Concert',
  date: '2027-09-10T18:30:00.000Z',
  ticketPrice: 120,
  totalSeats: 10,
  availableSeats: 4,
  createdBy: { name: 'Live Arts Org' },
};

const renderDetails = (user = attendeeUser) =>
  render(
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        loading: false,
      }}
    >
      <MemoryRouter initialEntries={['/events/evt-10']}>
        <Routes>
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/bookings" element={<div>My Bookings Page</div>} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

describe('Event Details & Booking Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders event details and clamps ticket quantity to available seats', async () => {
    const user = userEvent.setup();
    eventService.fetchEventById.mockResolvedValue({ event: baseEvent });

    renderDetails();

    expect(await screen.findByText('Symphony Under Stars')).toBeInTheDocument();
    expect(screen.getByText('City Amphitheater')).toBeInTheDocument();

    const incBtn = screen.getByRole('button', { name: /increase quantity/i });
    const qtyInput = screen.getByLabelText(/ticket quantity/i);

    await user.click(incBtn);
    await user.click(incBtn);
    await user.click(incBtn);
    expect(qtyInput).toHaveValue(4);
    expect(incBtn).toBeDisabled();
  });

  it('restricts booking for sold-out events', async () => {
    eventService.fetchEventById.mockResolvedValue({
      event: { ...baseEvent, availableSeats: 0 },
    });

    renderDetails();

    expect(
      await screen.findByText(/this event is currently sold out/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /confirm booking/i })
    ).not.toBeInTheDocument();
  });

  it('restricts booking for past events', async () => {
    eventService.fetchEventById.mockResolvedValue({
      event: { ...baseEvent, date: '2020-01-01T10:00:00.000Z' },
    });

    renderDetails();

    expect(
      await screen.findByText(/this event has already taken place/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /confirm booking/i })
    ).not.toBeInTheDocument();
  });

  it('submits a booking, shows confirmation reference, and refreshes seats', async () => {
    const user = userEvent.setup();
    eventService.fetchEventById
      .mockResolvedValueOnce({ event: baseEvent })
      .mockResolvedValueOnce({ event: { ...baseEvent, availableSeats: 2 } });

    bookingService.createBooking.mockResolvedValue({
      booking: {
        _id: 'bk-1',
        bookingReference: 'VF-20270101-AABBCCDD',
        quantity: 2,
        totalAmount: 240,
        status: 'confirmed',
      },
      availableSeats: 2,
    });

    renderDetails();
    await screen.findByText('Symphony Under Stars');

    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingService.createBooking).toHaveBeenCalledWith({
        eventId: 'evt-10',
        quantity: 2,
      });
    });

    expect(await screen.findByText(/booking confirmed!/i)).toBeInTheDocument();
    expect(screen.getByText('VF-20270101-AABBCCDD')).toBeInTheDocument();
  });

  it('displays error message when booking API fails', async () => {
    const user = userEvent.setup();
    eventService.fetchEventById.mockResolvedValue({ event: baseEvent });
    bookingService.createBooking.mockRejectedValue({
      response: { data: { message: 'Insufficient seats available for this booking.' } },
    });

    renderDetails();
    await screen.findByText('Symphony Under Stars');

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Insufficient seats available for this booking.'
    );
  });
});

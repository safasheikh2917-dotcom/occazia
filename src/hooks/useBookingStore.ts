import { useCallback, useEffect, useState } from 'react';
import {
  getSavedBookings,
  getSavedInquiries,
  updateBookingStatus,
  updateInquiryStatus,
} from '../lib/api';
import { Booking, BookingStatus, Inquiry } from '../types';

export function useBookingStore() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [b, i] = await Promise.all([getSavedBookings(), getSavedInquiries()]);
      setBookings(b);
      setInquiries(i);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const handleSync = () => {
      refresh();
    };
    window.addEventListener('occazia-store-updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('occazia-store-updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [refresh]);

  const changeBookingStatus = useCallback(
    async (id: string, status: BookingStatus, managerNote?: string) => {
      const updated = await updateBookingStatus(id, status, managerNote);
      setBookings(updated);
      return updated;
    },
    []
  );

  const changeInquiryStatus = useCallback(
    async (id: string, status: Inquiry['status'], managerNote?: string) => {
      const updated = await updateInquiryStatus(id, status, managerNote);
      setInquiries(updated);
      return updated;
    },
    []
  );

  return {
    bookings,
    inquiries,
    loading,
    refresh,
    changeBookingStatus,
    changeInquiryStatus,
  };
}

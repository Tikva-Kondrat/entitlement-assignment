/**
 * Shared validation utilities
 */

export const validators = {
  isEmail: (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  isUUID: (id: string): boolean => {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  },

  isDate: (date: string): boolean => {
    return !isNaN(Date.parse(date));
  },

  isFutureDate: (date: string): boolean => {
    return new Date(date) > new Date();
  },

  isPastDate: (date: string): boolean => {
    return new Date(date) < new Date();
  },

  isValidDateRange: (startDate: string, endDate: string): boolean => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return !isNaN(start.getTime()) && !isNaN(end.getTime()) && end > start;
  },
};

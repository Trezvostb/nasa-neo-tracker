import type { DateValidationResult } from '../types/neo';

const EXACT_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonth(year: number, month: number): number {
  switch (month) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
}

export function validateDate(input: string): DateValidationResult {
  if (input.trim().length === 0) {
    return {
      isValid: false,
      value: input,
      error: 'Please enter a date in YYYY-MM-DD format.',
    };
  }

  const match = EXACT_DATE_PATTERN.exec(input);
  if (!match) {
    return {
      isValid: false,
      value: input,
      error: 'Date must use exact YYYY-MM-DD format (for example, 2024-02-29).',
    };
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);

  if (year < 1) {
    return {
      isValid: false,
      value: input,
      error: 'Year must be 0001 or later.',
    };
  }

  if (month < 1 || month > 12) {
    return {
      isValid: false,
      value: input,
      error: `Month "${match[2]}" is invalid. Enter a month between 01 and 12.`,
    };
  }

  const maxDay = getDaysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return {
      isValid: false,
      value: input,
      error: `Date "${input}" does not exist in the Gregorian calendar.`,
    };
  }

  return {
    isValid: true,
    value: { value: input },
    error: null,
  };
}

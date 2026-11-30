import type { FormEvent } from 'react';
import styles from './DateForm.module.css';

interface DateFormProps {
  dateValue: string;
  validationError: string | null;
  isValid: boolean;
  isLoading: boolean;
  onDateChange: (nextValue: string) => void;
  onSubmit: () => void;
}

export function DateForm({
  dateValue,
  validationError,
  isValid,
  isLoading,
  onDateChange,
  onSubmit,
}: DateFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValid || isLoading) {
      return;
    }
    onSubmit();
  };

  const isDisabled = !isValid || isLoading;
  const describedBy = validationError
    ? 'neo-date-help neo-date-error'
    : 'neo-date-help';

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.fieldRow}>
        <div className={styles.fieldGroup}>
          <label className={styles.label} htmlFor="neo-date-input">
            Select observation date (YYYY-MM-DD)
          </label>
          <input
            id="neo-date-input"
            name="observationDate"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="YYYY-MM-DD"
            value={dateValue}
            onChange={(event) => onDateChange(event.target.value)}
            aria-invalid={!isValid}
            aria-describedby={describedBy}
            className={`${styles.input} ${!isValid ? styles.inputInvalid : ''}`}
          />
        </div>

        <button
          type="submit"
          className={styles.submitButton}
          disabled={isDisabled}
          aria-busy={isLoading}
        >
          {isLoading ? 'Fetching Asteroids…' : 'Fetch Asteroids'}
        </button>
      </div>

      <p id="neo-date-help" className={styles.helpText}>
        Enter a real Gregorian calendar date in YYYY-MM-DD format (for example, 2024-02-29).
      </p>

      {validationError && (
        <p id="neo-date-error" className={styles.errorText} role="status">
          {validationError}
        </p>
      )}
    </form>
  );
}

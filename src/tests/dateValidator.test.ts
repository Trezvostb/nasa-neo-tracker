import { describe, expect, it } from "vitest";
import { isValidDate, validateDate } from "../services/dateValidator";

describe("dateValidator", () => {
  it.each(["2024-01-01", "2024-02-29", "2000-02-29", "2026-12-31"])(
    "accepts valid date %s",
    (date) => {
      expect(isValidDate(date)).toBe(true);
      expect(validateDate(date)).toEqual({ valid: true, message: null });
    },
  );

  it.each([
    "",
    " ",
    "letters",
    "2026/02/28",
    "26-02-28",
    "2026-2-08",
    "2026-02-31",
    "2026-13-01",
    "2026-00-10",
    "2026-04-00",
    "1900-02-29",
    "0000-01-01",
  ])("rejects invalid date %s", (date) => {
    expect(isValidDate(date)).toBe(false);
    expect(validateDate(date).valid).toBe(false);
  });
});

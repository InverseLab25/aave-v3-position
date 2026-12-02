/**
 * When open, close and flip ask for quotes. One place, so the three screens cannot drift apart.
 * Kept out of `http.ts` because tests mock that module whole.
 */

/**
 * Wait after the last input change before asking for a quote. A quote fans out to every
 * aggregator, so pricing each keystroke queues rounds of that for numbers the user is still
 * typing past.
 */
export const QUOTE_DEBOUNCE_MS = 400

/**
 * Rest between one quote settling and the next being requested. A rest, not a fixed interval:
 * the real cadence is the debounce plus however long the quote takes plus this, so a slow route
 * never has two requests in flight. It is shorter than `QUOTE_TTL_MS` in `http.ts`, so a refresh
 * has to call `clearQuoteCache()` first or it gets the same answer back.
 */
export const QUOTE_REFRESH_MS = 3000

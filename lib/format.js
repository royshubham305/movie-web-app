import { formatCrore } from './movie-utils.mjs';

// Every box office amount is shown in crore, whatever unit admin typed.
export function formatAmount(amount) {
  return formatCrore(amount);
}

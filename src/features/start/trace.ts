export function binaryTrace(text: string, query: string) {
  const entries = text.trim() ? text.split(',').map((x) => x.trim()) : [];
  const values = entries.map(Number);
  const target = Number(query);
  if (
    entries.length > 32 ||
    [...entries, query.trim()].some((x) => !/^-?\d+$/.test(x) || !Number.isSafeInteger(Number(x)))
  ) {
    throw new Error(
      'Use at most 32 comma-separated whole numbers and a whole-number target. Clear the list to try an empty input.',
    );
  }
  if (values.some((n, i) => i > 0 && n < values[i - 1])) {
    throw new Error('Put the numbers in ascending order first. Otherwise discarding half can remove the target.');
  }
  const frames = [];
  let left = 0,
    right = values.length - 1;
  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    const x = values[mid];
    const message =
      x === target
        ? 'Match at index ' + mid + '.'
        : x < target
          ? x + ' is too small. Move the left boundary to ' + (mid + 1) + '.'
          : x + ' is too large. Move the right boundary to ' + (mid - 1) + '.';
    frames.push({ left, right, mid, message });
    if (x === target) return { values, frames, index: mid };
    if (x < target) left = mid + 1;
    else right = mid - 1;
  }
  frames.push({ left, right, mid: -1, message: 'The interval is empty. Return −1.' });
  return { values, frames, index: -1 };
}

export function cosine(a: number, b: number, c: number, d: number) {
  const dot = a * c + b * d;
  const lengthA = Math.hypot(a, b);
  const lengthB = Math.hypot(c, d);
  return { dot, lengthA, lengthB, score: lengthA && lengthB ? dot / (lengthA * lengthB) : null };
}

export function simulateRetry(firstCommitted: boolean, reuse: boolean, change: boolean) {
  const first = firstCommitted
    ? 'Order 42 was saved. The reply was lost.'
    : 'The first transaction rolled back. No order was saved.';
  const outcome = !firstCommitted
    ? 'Create one order. There is no saved purchase for this key.'
    : !reuse
      ? 'Create order 43. A new key represents another purchase, even if the basket is identical.'
      : change
        ? 'Reject the changed basket. The saved purchase for this key has different items.'
        : 'Return order 42. The existing purchase matches both the customer and basket.';
  return { first, outcome, count: firstCommitted && !reuse ? 2 : 1 };
}

export function convertToLowestUnit(amount: number): number {
  return Math.round(amount * 100);
}

export function toDisplayAmount(lowestUnit: number): number {
  return lowestUnit / 100;
}

export function formatMoney(lowestUnit: number, currency: string): string {
  const amount = toDisplayAmount(lowestUnit);
  const symbols: Record<string, string> = {
    USD: '$',
    NGN: '₦',
  };
  const symbol = symbols[currency] || '';

  return `${symbol}${amount.toFixed(2)}`;
}

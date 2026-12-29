export const DAILY_TIPS = [
  {
    "id": 1,
    "category": "basics"
  },
  {
    "id": 2,
    "category": "safety"
  },
  {
    "id": 3,
    "category": "payments"
  },
  {
    "id": 4,
    "category": "basics"
  },
  {
    "id": 5,
    "category": "safety"
  },
  {
    "id": 6,
    "category": "basics"
  },
  {
    "id": 7,
    "category": "safety"
  },
  {
    "id": 8,
    "category": "basics"
  },
  {
    "id": 9,
    "category": "payments"
  },
  {
    "id": 10,
    "category": "safety"
  },
  {
    "id": 11,
    "category": "basics"
  },
  {
    "id": 12,
    "category": "safety"
  },
  {
    "id": 13,
    "category": "basics"
  },
  {
    "id": 14,
    "category": "payments"
  },
  {
    "id": 15,
    "category": "safety"
  },
  {
    "id": 16,
    "category": "basics"
  },
  {
    "id": 17,
    "category": "safety"
  },
  {
    "id": 18,
    "category": "basics"
  },
  {
    "id": 19,
    "category": "payments"
  },
  {
    "id": 20,
    "category": "safety"
  },
  {
    "id": 21,
    "category": "basics"
  },
  {
    "id": 22,
    "category": "safety"
  },
  {
    "id": 23,
    "category": "basics"
  },
  {
    "id": 24,
    "category": "payments"
  },
  {
    "id": 25,
    "category": "safety"
  },
  {
    "id": 26,
    "category": "basics"
  },
  {
    "id": 27,
    "category": "safety"
  },
  {
    "id": 28,
    "category": "payments"
  },
  {
    "id": 29,
    "category": "basics"
  },
  {
    "id": 30,
    "category": "safety"
  }
];

/**
 * Returns today's tip based on calendar day of year (1-365).
 */
export function getTodayTip() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now - start;
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const index = dayOfYear % DAILY_TIPS.length;
  return DAILY_TIPS[index];
}

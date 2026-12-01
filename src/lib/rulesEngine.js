/**
 * FINORA Auto-Categorization Rules Engine
 * 
 * Simple, explainable keyword-based auto-categorization engine.
 * Takes a merchant name string and matches against plain JS rule sets.
 * Returns suggested category and confidence level.
 */

export const RULE_MAP = [
  {
    category: 'Food',
    keywords: ['swiggy', 'zomato', 'coffee', 'cafe', 'food', 'lunch', 'dinner', 'bakery', 'restaurant', 'basket', 'dmart', 'instamart', 'blinkit', 'zepto'],
  },
  {
    category: 'Transport',
    keywords: ['uber', 'ola', 'rapido', 'metro', 'auto', 'petrol', 'fuel', 'shell', 'hp petrol', 'indian oil'],
  },
  {
    category: 'Shopping',
    keywords: ['amazon', 'flipkart', 'myntra', 'zara', 'h&m', 'reliancetrends', 'ajio', 'decathlon'],
  },
  {
    category: 'Entertainment',
    keywords: ['netflix', 'spotify', 'pvr', 'cinemas', 'inox', 'bookmyshow', 'concert', 'game', 'steam'],
  },
  {
    category: 'Bills',
    keywords: ['electricity', 'airtel', 'jio', 'jiofiber', 'water', 'gas', 'bill', 'recharge', 'bescom'],
  },
  {
    category: 'Health',
    keywords: ['apollo', 'pharmacy', 'medplus', 'practo', 'hospital', 'clinic', 'doctor', 'lab'],
  },
  {
    category: 'Education',
    keywords: ['crossword', 'books', 'college', 'course', 'udemy', 'coursera', 'stationery', 'tuition'],
  },
  {
    category: 'Rent',
    keywords: ['rent', 'landlord', 'nobroker', 'housing'],
  },
]

/**
 * Evaluates a merchant name against rule keywords.
 * @param {string} merchant 
 * @returns {{ category: string, matchedRule: boolean, suggested: string }}
 */
export function autoCategorize(merchant) {
  if (!merchant || typeof merchant !== 'string') {
    return { category: 'Other', matchedRule: false }
  }

  const query = merchant.toLowerCase().trim()

  for (const rule of RULE_MAP) {
    for (const keyword of rule.keywords) {
      if (query.includes(keyword)) {
        return {
          category: rule.category,
          matchedRule: true,
          keywordMatched: keyword,
        }
      }
    }
  }

  return { category: 'Other', matchedRule: false }
}

/**
 * Returns suggested category string for quick assignment.
 */
export function getSuggestedCategory(merchant) {
  return autoCategorize(merchant).category
}

/**
 * Rule-based environmental scoring engine.
 *
 * Each sub-score is 0-25, summing to a 0-100 total. This is intentionally
 * simple for v1 (Yuka and similar apps start rule-based too) - swap in a
 * trained model later without changing the API surface, since callers only
 * ever see { value, grade, breakdown }.
 */

const PROBLEM_PACKAGING = ['plastic', 'polystyrene', 'pvc'];
const GOOD_PACKAGING = ['glass', 'cardboard', 'paper', 'aluminium', 'metal'];

const RED_FLAG_INGREDIENTS = ['palm oil', 'palm-oil'];

const GOOD_LABELS = [
  'organic',
  'fair-trade',
  'rainforest-alliance',
  'eu-organic',
  'vegan',
];

function scorePackaging(packaging = []) {
  if (!packaging.length) return 12; // unknown = neutral, not penalized

  const hasProblem = packaging.some((p) =>
    PROBLEM_PACKAGING.some((bad) => p.toLowerCase().includes(bad))
  );
  const hasGood = packaging.some((p) =>
    GOOD_PACKAGING.some((good) => p.toLowerCase().includes(good))
  );

  if (hasProblem && !hasGood) return 5;
  if (hasProblem && hasGood) return 14;
  if (hasGood) return 23;
  return 12;
}

function scoreIngredients(ingredients = [], novaGroup) {
  let score = 18; // baseline

  const hasRedFlag = ingredients.some((i) =>
    RED_FLAG_INGREDIENTS.some((flag) => i.toLowerCase().includes(flag))
  );
  if (hasRedFlag) score -= 8;

  // NOVA 4 = ultra-processed, correlates with higher environmental footprint
  // from processing energy and packaging layers.
  if (novaGroup === 4) score -= 6;
  if (novaGroup === 1) score += 5;

  return clamp(score, 0, 25);
}

function scoreTransport(category) {
  // Placeholder heuristic until origin/distance data is wired in (v2):
  // imported/exotic categories assumed higher transport footprint than
  // staple/local categories. This is intentionally coarse - swap for
  // real origin-country + distance data once packaging tags with
  // "manufacturing-place" are parsed.
  if (!category) return 12;
  const highTransport = ['exotic-fruits', 'seafood', 'imported'];
  if (highTransport.some((c) => category.includes(c))) return 6;
  return 15;
}

function scoreCertifications(labels = []) {
  const matches = labels.filter((l) =>
    GOOD_LABELS.some((good) => l.toLowerCase().includes(good))
  ).length;

  if (matches === 0) return 8;
  if (matches === 1) return 16;
  return 25;
}

function gradeFromValue(value) {
  if (value >= 80) return 'A';
  if (value >= 60) return 'B';
  if (value >= 40) return 'C';
  if (value >= 20) return 'D';
  return 'E';
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

/**
 * @param {object} product - normalized product shape (see offService.js)
 * @returns {{ value: number, grade: string, breakdown: object, computedAt: Date }}
 */
function computeEcoScore(product) {
  const packaging = scorePackaging(product.packaging);
  const ingredients = scoreIngredients(product.ingredients, product.novaGroup);
  const transport = scoreTransport(product.category);
  const certifications = scoreCertifications(product.labels);

  const value = packaging + ingredients + transport + certifications;

  return {
    value,
    grade: gradeFromValue(value),
    breakdown: { packaging, ingredients, transport, certifications },
    computedAt: new Date(),
  };
}

module.exports = { computeEcoScore };

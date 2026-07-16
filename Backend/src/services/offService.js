const axios = require('axios');

const BASE_URL = 'https://world.openfoodfacts.org/api/v2/product';

/**
 * Fetches a product from Open Food Facts by barcode.
 * Returns null if the product isn't found (status 0 in OFF's response),
 * rather than throwing, so callers can decide how to handle "unknown product".
 */
async function fetchProductByBarcode(barcode) {
  const url = `${BASE_URL}/${barcode}.json`;

  const { data } = await axios.get(url, {
    timeout: 8000,
    headers: {
      // OFF asks API consumers to identify themselves
      'User-Agent': 'EcoScan/1.0 (student project)',
    },
  });

  if (!data || data.status !== 1 || !data.product) {
    return null;
  }

  return normalizeOFFProduct(data.product);
}

/**
 * Maps OFF's sprawling response shape down to the fields EcoScan needs.
 * Keeping this in one place means the scoring engine and DB model never
 * have to know about OFF's raw field names.
 */
function normalizeOFFProduct(p) {
  return {
    name: p.product_name || p.generic_name || 'Unknown product',
    brand: p.brands || null,
    category: (p.categories_tags && p.categories_tags[0]) || null,
    imageUrl: p.image_front_url || p.image_url || null,
    packaging: p.packaging_tags || [],
    ingredients: (p.ingredients || []).map((i) => i.text).filter(Boolean),
    labels: p.labels_tags || [],
    nutriScore: (p.nutriscore_grade || '').toUpperCase() || null,
    novaGroup: p.nova_group || null,
    ecoscoreGrade: (p.ecoscore_grade || '').toUpperCase() || null,
  };
}

module.exports = { fetchProductByBarcode };

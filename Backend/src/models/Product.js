const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    barcode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: { type: String, required: true },
    brand: { type: String },
    category: { type: String },
    imageUrl: { type: String },

    // Raw fields pulled from Open Food Facts, kept for re-scoring later
    // without another API call.
    packaging: [{ type: String }],
    ingredients: [{ type: String }],
    labels: [{ type: String }],
    nutriScore: { type: String },
    novaGroup: { type: Number },
    ecoscoreGrade: { type: String }, // OFF's own eco-score, if present

    // EcoScan's own computed score
    ecoScore: {
      value: { type: Number, min: 0, max: 100 },
      grade: { type: String, enum: ['A', 'B', 'C', 'D', 'E'] },
      breakdown: {
        packaging: { type: Number },
        ingredients: { type: Number },
        transport: { type: Number },
        certifications: { type: Number },
      },
      computedAt: { type: Date },
    },

    source: { type: String, default: 'openfoodfacts' },
    lastFetchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);

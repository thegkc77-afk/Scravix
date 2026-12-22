import { connectDB, disconnectDB } from '../config/db.js';
import { ScrapCategory } from '../models/ScrapCategory.js';
import { ScrapMaterial } from '../models/ScrapMaterial.js';
import { FAQ } from '../models/FAQ.js';

const CATEGORIES = [
  { slug: 'paper-cardboard', name: 'Paper & Cardboard', hindiName: 'कागज और गत्ता', sortOrder: 1 },
  { slug: 'plastic', name: 'Plastic', hindiName: 'प्लास्टिक', sortOrder: 2 },
  { slug: 'metal', name: 'Metal', hindiName: 'धातु', sortOrder: 3 },
  { slug: 'ewaste', name: 'E-Waste', hindiName: 'ई-कचरा', sortOrder: 4 },
  { slug: 'glass', name: 'Glass', hindiName: 'कांच', sortOrder: 5 },
  { slug: 'textile', name: 'Textile', hindiName: 'कपड़ा', sortOrder: 6 },
  { slug: 'appliances', name: 'Appliances', hindiName: 'पुराने उपकरण', sortOrder: 7 },
  { slug: 'industrial', name: 'Industrial Scrap', hindiName: 'औद्योगिक कबाड़', sortOrder: 8 },
  { slug: 'other', name: 'Other Scrap', hindiName: 'अन्य कबाड़', sortOrder: 9 },
];

const MATERIALS = [
  { slug: 'newspaper', name: 'Newspaper', categorySlug: 'paper-cardboard' },
  { slug: 'cardboard', name: 'Cardboard', categorySlug: 'paper-cardboard' },
  { slug: 'plastic', name: 'Plastic', categorySlug: 'plastic' },
  { slug: 'iron', name: 'Iron', categorySlug: 'metal' },
  { slug: 'steel', name: 'Steel', categorySlug: 'metal' },
  { slug: 'aluminium', name: 'Aluminium', categorySlug: 'metal' },
  { slug: 'copper', name: 'Copper', categorySlug: 'metal' },
  { slug: 'brass', name: 'Brass', categorySlug: 'metal' },
  { slug: 'ewaste', name: 'E-Waste', categorySlug: 'ewaste' },
  { slug: 'glass', name: 'Glass', categorySlug: 'glass' },
  { slug: 'textile', name: 'Textile', categorySlug: 'textile' },
  { slug: 'appliances', name: 'Old Appliances', categorySlug: 'appliances' },
  { slug: 'other', name: 'Other Scrap', categorySlug: 'other' },
];

export const seedCatalog = async () => {
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await ScrapCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, doc._id);
  }

  for (const mat of MATERIALS) {
    await ScrapMaterial.findOneAndUpdate(
      { slug: mat.slug },
      {
        $setOnInsert: {
          slug: mat.slug,
          name: mat.name,
          categoryId: categoryMap.get(mat.categorySlug),
        },
      },
      { upsert: true, new: true }
    );
  }

  const faqCount = await FAQ.countDocuments();
  if (faqCount === 0) {
    await FAQ.insertMany([
      {
        question: 'What is Scravix?',
        answer:
          'Scravix connects households and businesses with nearby local collectors and bulk scrap dealers.',
        sortOrder: 1,
      },
      {
        question: 'Can I sell only 1 kg of scrap?',
        answer: 'Yes, Scravix supports quantities from 1 kg to 500 kg.',
        sortOrder: 2,
      },
    ]);
  }
};

if (process.argv[1]?.endsWith('seed.js')) {
  connectDB()
    .then(() => seedCatalog())
    .then(() => {
      console.log('Seeded Scravix catalog successfully.');
      return disconnectDB();
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

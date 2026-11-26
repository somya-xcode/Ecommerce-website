const { getMockProducts, sampleProducts, sections } = require('../src/data/sampleProducts');

describe('Sample product catalog', () => {
  it('provides at least ten unique products in every shopping category', () => {
    expect(sections).toHaveLength(12);

    sections.forEach((section) => {
      expect(section.products.length).toBeGreaterThanOrEqual(10);
    });
    expect(sampleProducts.length).toBeGreaterThanOrEqual(120);
    expect(new Set(sampleProducts.map((product) => product.name)).size).toBe(sampleProducts.length);
  });

  it('creates mock products with stable local IDs for the development API', () => {
    const mockProducts = getMockProducts();

    expect(mockProducts).toHaveLength(sampleProducts.length);
    expect(mockProducts[0]._id).toBe('mock_prod_1');
    expect(mockProducts.every((product) => product.category && product.images.length > 0)).toBe(true);
  });
});

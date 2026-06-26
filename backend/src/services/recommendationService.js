const Product = require('../models/Product');

/**
 * Recommends products based on content similarity:
 * 1. Category match (Weight: 3)
 * 2. Overlapping tags (Weight: 2 per tag)
 * 3. Price similarity (Weight: 2 max, based on proximity ratio)
 */
const getRecommendationsForProduct = async (productId) => {
  try {
    let baseProduct;
    let candidates = [];

    if (global.isMockDb) {
      baseProduct = global.mockProducts.find((p) => p._id === productId);
      if (!baseProduct) return [];
      candidates = global.mockProducts.filter((p) => p._id !== productId);
    } else {
      baseProduct = await Product.findById(productId);
      if (!baseProduct) return [];
      candidates = await Product.find({ _id: { $ne: productId } });
    }

    if (candidates.length === 0) {
      return [];
    }

    const scoredCandidates = candidates.map((candidate) => {
      let score = 0;

      // 1. Category Similarity (Weight 3)
      if (candidate.category === baseProduct.category) {
        score += 3;
      }

      // 2. Tag Similarity (Weight 2 per match)
      if (baseProduct.tags && candidate.tags) {
        const sharedTags = candidate.tags.filter((t) =>
          baseProduct.tags.includes(t)
        );
        score += sharedTags.length * 2;
      }

      // 3. Price Similarity (Weight 2 max)
      const basePrice = baseProduct.price;
      const candidatePrice = candidate.price;
      if (basePrice > 0 && candidatePrice > 0) {
        const diffRatio = Math.abs(candidatePrice - basePrice) / Math.max(candidatePrice, basePrice);
        score += Math.max(0, (1 - diffRatio) * 2);
      }

      return {
        product: candidate,
        score: score,
      };
    });

    // Sort by score descending and return products
    scoredCandidates.sort((a, b) => b.score - a.score);
    
    // Return top 5 recommendations
    return scoredCandidates.slice(0, 5).map((item) => item.product);
  } catch (error) {
    console.error('Error in recommendation service:', error);
    return [];
  }
};

module.exports = {
  getRecommendationsForProduct,
};

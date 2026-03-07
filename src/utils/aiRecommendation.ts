import { Product, Recommendation, PricePoint } from '../types';

export const generateRecommendation = (product: Product): Recommendation => {
  const { priceHistory, targetPrice, currentPrice } = product;
  
  if (priceHistory.length < 7) {
    return {
      action: 'WAIT',
      confidence: 0.5,
      reasoning: 'Not enough price data to make a reliable recommendation. Wait for more data.',
      priceChange: 0,
      trend: 'STABLE'
    };
  }
  
  // Calculate recent trends
  const recentPrices = priceHistory.slice(-7).map(p => p.price);
  const oldPrices = priceHistory.slice(-14, -7).map(p => p.price);
  
  const recentAvg = recentPrices.reduce((a, b) => a + b, 0) / recentPrices.length;
  const oldAvg = oldPrices.length > 0 ? oldPrices.reduce((a, b) => a + b, 0) / oldPrices.length : recentAvg;
  
  const priceChange = ((recentAvg - oldAvg) / oldAvg) * 100;
  const trend = Math.abs(priceChange) < 2 ? 'STABLE' : priceChange > 0 ? 'RISING' : 'FALLING';
  
  // Calculate historical statistics
  const allPrices = priceHistory.map(p => p.price);
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const avgPrice = allPrices.reduce((a, b) => a + b, 0) / allPrices.length;
  
  // AI-like decision logic
  let action: Recommendation['action'] = 'WAIT';
  let confidence = 0.5;
  let reasoning = '';
  
  // Check if target price is met
  if (targetPrice && currentPrice <= targetPrice) {
    action = 'BUY_NOW';
    confidence = 0.9;
    reasoning = `Current price (₹${currentPrice}) has reached your target price (₹${targetPrice})!`;
  }
  // Check if it's near historical minimum
  else if (currentPrice <= minPrice * 1.05) {
    action = 'BUY_NOW';
    confidence = 0.85;
    reasoning = `Current price is near historical minimum (₹${minPrice.toFixed(2)}). Great deal!`;
  }
  // Check if price is significantly below average
  else if (currentPrice < avgPrice * 0.9) {
    action = 'GOOD_DEAL';
    confidence = 0.75;
    reasoning = `Price is ${((avgPrice - currentPrice) / avgPrice * 100).toFixed(1)}% below average. Good time to buy.`;
  }
  // Check trend direction
  else if (trend === 'FALLING' && priceChange < -5) {
    action = 'WAIT';
    confidence = 0.7;
    reasoning = `Price is dropping fast (${priceChange.toFixed(1)}%). Wait for further decline.`;
  }
  else if (trend === 'RISING' && priceChange > 5) {
    action = 'BUY_NOW';
    confidence = 0.6;
    reasoning = `Price is rising (${priceChange.toFixed(1)}%). Buy before it increases further.`;
  }
  else if (currentPrice > avgPrice * 1.1) {
    action = 'WAIT';
    confidence = 0.8;
    reasoning = `Current price is ${((currentPrice - avgPrice) / avgPrice * 100).toFixed(1)}% above average. Wait for a better deal.`;
  }
  else {
    action = 'GOOD_DEAL';
    confidence = 0.6;
    reasoning = 'Price is stable and reasonable. Good time to buy if you need it.';
  }
  
  return {
    action,
    confidence,
    reasoning,
    priceChange: Math.round(priceChange * 100) / 100,
    trend
  };
};
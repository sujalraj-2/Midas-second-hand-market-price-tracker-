export interface Product {
  id: string;
  name: string;
  url: string;
  currentPrice: number;
  targetPrice?: number;
  imageUrl: string;
  store: string;
  createdAt: Date;
  priceHistory: PricePoint[];
}

export interface PricePoint {
  date: Date;
  price: number;
}

export interface Recommendation {
  action: 'BUY_NOW' | 'WAIT' | 'GOOD_DEAL';
  confidence: number;
  reasoning: string;
  priceChange: number;
  trend: 'RISING' | 'FALLING' | 'STABLE';
}
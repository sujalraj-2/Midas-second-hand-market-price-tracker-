import React from 'react';
import { TrendingUp, TrendingDown, Package, Target } from 'lucide-react';
import { Product, Recommendation } from '../types';

interface DashboardProps {
  products: Product[];
  recommendations: Map<string, Recommendation>;
}

export const Dashboard: React.FC<DashboardProps> = ({ products, recommendations }) => {
  const totalProducts = products.length;
  const buyNowCount = Array.from(recommendations.values()).filter(r => r.action === 'BUY_NOW').length;
  const targetMetCount = products.filter(p => 
    p.targetPrice && p.currentPrice <= p.targetPrice
  ).length;
  const avgSavings = products.reduce((acc, product) => {
    const history = product.priceHistory;
    if (history.length === 0) return acc;
    const maxPrice = Math.max(...history.map(h => h.price));
    const savings = maxPrice - product.currentPrice;
    return acc + Math.max(0, savings);
  }, 0) / Math.max(1, products.length);

  const stats = [
    {
      label: 'Tracked Products',
      value: totalProducts,
      icon: Package,
      color: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    {
      label: 'Buy Now Alerts',
      value: buyNowCount,
      icon: TrendingUp,
      color: 'text-green-600 bg-green-50 border-green-200'
    },
    {
      label: 'Targets Met',
      value: targetMetCount,
      icon: Target,
      color: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    {
      label: 'Avg. Potential Savings',
      value: `₹${avgSavings.toFixed(0)}`,
      icon: TrendingDown,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
            </div>
            <div className={`p-3 rounded-lg border ${stat.color}`}>
              <stat.icon size={24} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
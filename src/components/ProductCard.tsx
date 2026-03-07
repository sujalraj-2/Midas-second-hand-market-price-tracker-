import React from 'react';
import { TrendingUp, TrendingDown, Minus, Target, Trash2, Bell, CreditCard as Edit2, Image } from 'lucide-react';
import { Product, Recommendation } from '../types';
import { PriceChart } from './PriceChart';

const PRODUCT_IMAGES = {
  'Phone': 'https://images.pexels.com/photos/404280/pexels-photo-404280.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Laptop': 'https://images.pexels.com/photos/205421/pexels-photo-205421.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Camera': 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Headphones': 'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Watch': 'https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Tablet': 'https://images.pexels.com/photos/1334597/pexels-photo-1334597.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Gaming': 'https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'TV': 'https://images.pexels.com/photos/1201996/pexels-photo-1201996.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Shoes': 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Clothing': 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Books': 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Home': 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Sports': 'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Beauty': 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Tools': 'https://images.pexels.com/photos/162553/keys-workshop-mechanic-tools-162553.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
  'Jewelry': 'https://images.pexels.com/photos/1927259/pexels-photo-1927259.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop'
};

interface ProductCardProps {
  product: Product;
  recommendation: Recommendation;
  onDelete: (id: string) => void;
  onUpdateTarget: (id: string, targetPrice: number) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  recommendation,
  onDelete,
  onUpdateTarget
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [targetPrice, setTargetPrice] = React.useState(product.targetPrice?.toString() || '');

  const getRecommendationColor = (action: Recommendation['action']) => {
    switch (action) {
      case 'BUY_NOW': return 'text-green-600 bg-green-50 border-green-200';
      case 'WAIT': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'GOOD_DEAL': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRecommendationIcon = (action: Recommendation['action']) => {
    switch (action) {
      case 'BUY_NOW': return <TrendingUp size={16} />;
      case 'WAIT': return <Minus size={16} />;
      case 'GOOD_DEAL': return <TrendingDown size={16} />;
    }
  };

  const getTrendIcon = (trend: Recommendation['trend']) => {
    switch (trend) {
      case 'RISING': return <TrendingUp size={14} className="text-red-500" />;
      case 'FALLING': return <TrendingDown size={14} className="text-green-500" />;
      case 'STABLE': return <Minus size={14} className="text-gray-500" />;
    }
  };

  const handleTargetUpdate = () => {
    const price = parseFloat(targetPrice);
    if (!isNaN(price) && price > 0) {
      onUpdateTarget(product.id, price);
    }
  };

  const isTargetMet = product.targetPrice && product.currentPrice <= product.targetPrice;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md dark:hover:shadow-lg transition-all duration-200">
      <div className="p-6">
        <div className="flex items-start space-x-4">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-16 h-16 object-cover rounded-lg bg-gray-100 dark:bg-gray-700"
            onError={(e) => {
              e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yNCAyOEg0MFY0MEgyNFYyOFoiIGZpbGw9IiM5Q0EzQUYiLz4KPC9zdmc+Cg==';
            }}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{product.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{product.store}</p>
            <div className="flex items-center space-x-2 mb-2">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">₹{product.currentPrice}</span>
              <div className="flex items-center space-x-1">
                {getTrendIcon(recommendation.trend)}
                <span className={`text-sm ${
                  recommendation.trend === 'FALLING' ? 'text-green-600' : 
                  recommendation.trend === 'RISING' ? 'text-red-600' : 
                  'text-gray-600'
                }`}>
                  {Math.abs(recommendation.priceChange).toFixed(1)}%
                </span>
              </div>
            </div>
            
            <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium border ${getRecommendationColor(recommendation.action)}`}>
              {getRecommendationIcon(recommendation.action)}
              <span>{recommendation.action.replace('_', ' ')}</span>
              <span className="text-xs opacity-75">({Math.round(recommendation.confidence * 100)}%)</span>
            </div>
          </div>
          
          <div className="flex flex-col space-y-2">
            {isTargetMet && (
              <div className="flex items-center space-x-1 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
                <Bell size={12} />
                <span className="text-xs font-medium">Target Met!</span>
              </div>
            )}
            <button
              onClick={() => onDelete(product.id)}
              className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Delete product"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Target Price Section */}
        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center space-x-1">
              <Target size={14} />
              <span>Target Price</span>
            </label>
          </div>
          <div className="flex space-x-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-2 text-gray-500 dark:text-gray-400 text-sm">₹</span>
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="Set target price"
                className="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-600 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleTargetUpdate}
              className="px-3 py-2 text-sm bg-blue-600 dark:bg-blue-500 text-white rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
            >
              Set
            </button>
          </div>
        </div>

        {/* Recommendation */}
        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <p className="text-sm text-blue-800 dark:text-blue-300">{recommendation.reasoning}</p>
        </div>

        {/* Expand for chart */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full mt-4 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
        >
          {isExpanded ? 'Hide' : 'Show'} Price History
        </button>

        {isExpanded && (
          <div className="mt-4 border-t border-gray-200 dark:border-gray-600 pt-4">
            <PriceChart priceHistory={product.priceHistory} targetPrice={product.targetPrice} />
          </div>
        )}
      </div>
    </div>
  );
};
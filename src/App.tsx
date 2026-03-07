import React, { useState, useEffect } from 'react';
import { Plus, ShoppingCart, Bell, Moon, Sun } from 'lucide-react';
import { Product, Recommendation } from './types';
import { generatePriceHistory, extractProductInfo } from './utils/priceGenerator';
import { generateRecommendation } from './utils/aiRecommendation';
import { saveProducts, loadProducts, requestNotificationPermission, sendNotification } from './utils/storage';
import { useTheme } from './contexts/ThemeContext';
import { AddProductModal } from './components/AddProductModal';
import { ProductCard } from './components/ProductCard';
import { Dashboard } from './components/Dashboard';

function App() {
  const { isDark, toggleTheme } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [recommendations, setRecommendations] = useState<Map<string, Recommendation>>(new Map());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  // Load products on mount
  useEffect(() => {
    const loadedProducts = loadProducts();
    setProducts(loadedProducts);
    
    // Update price history for existing products (simulate real-time updates)
    if (loadedProducts.length > 0) {
      const updatedProducts = loadedProducts.map(product => ({
        ...product,
        priceHistory: generatePriceHistory(product.currentPrice, 30)
      }));
      setProducts(updatedProducts);
      saveProducts(updatedProducts);
    }
  }, []);

  // Generate recommendations when products change
  useEffect(() => {
    const newRecommendations = new Map<string, Recommendation>();
    products.forEach(product => {
      const recommendation = generateRecommendation(product);
      newRecommendations.set(product.id, recommendation);
      
      // Check for target price alerts
      if (product.targetPrice && product.currentPrice <= product.targetPrice && notificationsEnabled) {
        sendNotification(
          'Price Alert!',
          `${product.name} has reached your target price of ₹${product.targetPrice}!`,
        );
      }
    });
    setRecommendations(newRecommendations);
  }, [products, notificationsEnabled]);

  // Request notification permission on mount
  useEffect(() => {
    requestNotificationPermission().then(setNotificationsEnabled);
  }, []);

  const addProduct = (url: string, targetPrice?: number, customName?: string, customImage?: string) => {
    const productInfo = extractProductInfo(url);
    const priceHistory = generatePriceHistory(productInfo.basePrice);
    const currentPrice = priceHistory[priceHistory.length - 1].price;
    
    const newProduct: Product = {
      id: Date.now().toString(),
      name: customName || productInfo.name,
      url,
      currentPrice,
      targetPrice,
      imageUrl: customImage || productInfo.imageUrl,
      store: productInfo.store,
      createdAt: new Date(),
      priceHistory
    };

    const updatedProducts = [...products, newProduct];
    setProducts(updatedProducts);
    saveProducts(updatedProducts);

    if (notificationsEnabled) {
      sendNotification(
        'Product Added!',
        `Now tracking ${newProduct.name} from ${newProduct.store}`
      );
    }
  };

  const deleteProduct = (id: string) => {
    const updatedProducts = products.filter(p => p.id !== id);
    setProducts(updatedProducts);
    saveProducts(updatedProducts);
  };

  const updateTargetPrice = (id: string, targetPrice: number) => {
    const updatedProducts = products.map(product => 
      product.id === id ? { ...product, targetPrice } : product
    );
    setProducts(updatedProducts);
    saveProducts(updatedProducts);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const updatedProducts = products.map(product => 
      product.id === id ? { ...product, ...updates } : product
    );
    setProducts(updatedProducts);
    saveProducts(updatedProducts);
  };

  const enableNotifications = async () => {
    const enabled = await requestNotificationPermission();
    setNotificationsEnabled(enabled);
    if (enabled) {
      sendNotification('Notifications Enabled!', 'You will now receive price alerts');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-100 dark:border-gray-700 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-600 dark:bg-blue-500 rounded-lg">
                <ShoppingCart size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">MIDAS</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Smart e-commerce price monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {isDark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              
              <button
                onClick={enableNotifications}
                className={`p-2 rounded-lg transition-colors ${
                  notificationsEnabled 
                    ? 'text-green-600 bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30' 
                    : 'text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
                title={notificationsEnabled ? 'Notifications enabled' : 'Enable notifications'}
              >
                <Bell size={20} />
              </button>
              
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center space-x-2 bg-blue-600 dark:bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors"
              >
                <Plus size={20} />
                <span className="hidden sm:inline">Add Product</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Stats */}
        <Dashboard products={products} recommendations={recommendations} />

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                recommendation={recommendations.get(product.id) || {
                  action: 'WAIT',
                  confidence: 0,
                  reasoning: 'Recommendation loading...',
                  priceChange: 0,
                  trend: 'STABLE'
                }}
                onDelete={deleteProduct}
                onUpdateTarget={updateTargetPrice}
                onUpdateProduct={updateProduct}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="max-w-md mx-auto">
              <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <ShoppingCart size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Products Yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start tracking your favorite products from Amazon, Flipkart, and other e-commerce sites.
                </p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center space-x-2 bg-blue-600 dark:bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors mx-auto"
                >
                  <Plus size={20} />
                  <span>Add Your First Product</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddProduct={addProduct}
      />
    </div>
  );
}

export default App;
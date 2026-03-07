import { PricePoint } from '../types';

// --- Normalize URLs to desktop versions ---
const normalizeUrlForStore = (inputUrl: string): string => {
  try {
    const parsed = new URL(inputUrl.trim());

    // Amazon mobile -> desktop
    if (parsed.hostname.startsWith("m.amazon.")) {
      parsed.hostname = parsed.hostname.replace("m.amazon.", "www.amazon.");
    }

    // Amazon short link (amzn.to) stays as is for now
    // Ideally, expand via backend request

    // Flipkart mobile -> desktop
    if (parsed.hostname.startsWith("dl.flipkart.")) {
      parsed.hostname = "www.flipkart.com";
    }

    return parsed.toString();
  } catch {
    return inputUrl; // fallback
  }
};

// Extract product name from URL path and query parameters
const extractProductNameFromUrl = (url: string): string => {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;
    const searchParams = parsed.searchParams;

    // Amazon product name extraction
    if (hostname.includes('amazon')) {
      // Amazon URLs often have product names in the path like /product-name/dp/ASIN
      const pathParts = pathname.split('/');
      const dpIndex = pathParts.findIndex(part => part === 'dp' || part === 'gp');
      
      if (dpIndex > 0) {
        const productNamePart = pathParts[dpIndex - 1];
        if (productNamePart && productNamePart !== 'dp' && productNamePart !== 'gp') {
          return productNamePart.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        }
      }
      
      // Fallback: look for common Amazon product indicators
      const productMatch = pathname.match(/\/([^\/]+)\/dp\//);
      if (productMatch) {
        return productMatch[1].replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
    }

    // Flipkart product name extraction
    if (hostname.includes('flipkart')) {
      // Flipkart URLs often have product names in the path
      const pathParts = pathname.split('/');
      const productPart = pathParts.find(part => 
        part.length > 10 && 
        part.includes('-') && 
        !part.startsWith('p-')
      );
      
      if (productPart) {
        return productPart.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
    }

    // eBay product name extraction
    if (hostname.includes('ebay')) {
      const pathParts = pathname.split('/');
      const productPart = pathParts.find(part => 
        part.length > 10 && 
        part.includes('-') &&
        !part.match(/^\d+$/)
      );
      
      if (productPart) {
        return productPart.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }
    }

    // Generic extraction from URL path
    const pathParts = pathname.split('/').filter(part => part.length > 0);
    const longestPart = pathParts.reduce((longest, current) => 
      current.length > longest.length ? current : longest, ''
    );

    if (longestPart.length > 5) {
      return longestPart.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    return 'Product from ' + hostname.replace('www.', '').split('.')[0];
  } catch {
    return 'Unknown Product';
  }
};

// Determine product category from URL and name
const determineCategory = (url: string, productName: string): string => {
  const urlLower = url.toLowerCase();
  const nameLower = productName.toLowerCase();

  // Electronics keywords
  if (nameLower.match(/\b(phone|mobile|smartphone|iphone|samsung|laptop|computer|tablet|ipad|headphone|earphone|speaker|camera|tv|monitor|keyboard|mouse)\b/) ||
      urlLower.includes('/electronics/') || urlLower.includes('/computers/') || urlLower.includes('/mobile/')) {
    return 'Electronics';
  }

  // Clothing keywords
  if (nameLower.match(/\b(shirt|t-shirt|jeans|dress|shoes|sneakers|jacket|hoodie|pants|shorts|skirt|blouse|sweater)\b/) ||
      urlLower.includes('/clothing/') || urlLower.includes('/fashion/') || urlLower.includes('/apparel/')) {
    return 'Clothing';
  }

  // Home & Kitchen
  if (nameLower.match(/\b(kitchen|home|furniture|chair|table|bed|sofa|lamp|decor|cookware|appliance)\b/) ||
      urlLower.includes('/home/') || urlLower.includes('/kitchen/') || urlLower.includes('/furniture/')) {
    return 'Home & Kitchen';
  }

  // Books
  if (nameLower.match(/\b(book|novel|guide|manual|textbook|ebook)\b/) ||
      urlLower.includes('/books/') || urlLower.includes('/kindle/')) {
    return 'Books';
  }

  // Sports & Fitness
  if (nameLower.match(/\b(sports|fitness|gym|exercise|yoga|running|cycling|football|cricket|tennis)\b/) ||
      urlLower.includes('/sports/') || urlLower.includes('/fitness/')) {
    return 'Sports & Fitness';
  }

  // Beauty & Personal Care
  if (nameLower.match(/\b(beauty|cosmetics|skincare|makeup|perfume|shampoo|soap|cream|lotion)\b/) ||
      urlLower.includes('/beauty/') || urlLower.includes('/personal-care/')) {
    return 'Beauty & Personal Care';
  }

  return 'General';
};

// Generate realistic price based on category and product name
const generateRealisticPrice = (category: string, productName: string): number => {
  const nameLower = productName.toLowerCase();

  // Electronics pricing
  if (category === 'Electronics') {
    if (nameLower.includes('iphone') || nameLower.includes('samsung galaxy')) return Math.floor(Math.random() * 50000) + 30000;
    if (nameLower.includes('laptop') || nameLower.includes('macbook')) return Math.floor(Math.random() * 80000) + 25000;
    if (nameLower.includes('headphone') || nameLower.includes('earphone')) return Math.floor(Math.random() * 15000) + 1000;
    if (nameLower.includes('tv') || nameLower.includes('monitor')) return Math.floor(Math.random() * 40000) + 10000;
    return Math.floor(Math.random() * 25000) + 5000;
  }

  // Clothing pricing
  if (category === 'Clothing') {
    if (nameLower.includes('shoes') || nameLower.includes('sneakers')) return Math.floor(Math.random() * 8000) + 1500;
    if (nameLower.includes('jeans') || nameLower.includes('pants')) return Math.floor(Math.random() * 4000) + 800;
    if (nameLower.includes('shirt') || nameLower.includes('t-shirt')) return Math.floor(Math.random() * 2000) + 500;
    return Math.floor(Math.random() * 3000) + 600;
  }

  // Home & Kitchen pricing
  if (category === 'Home & Kitchen') {
    if (nameLower.includes('sofa') || nameLower.includes('bed')) return Math.floor(Math.random() * 30000) + 10000;
    if (nameLower.includes('table') || nameLower.includes('chair')) return Math.floor(Math.random() * 15000) + 3000;
    return Math.floor(Math.random() * 8000) + 1000;
  }

  // Books pricing
  if (category === 'Books') {
    return Math.floor(Math.random() * 1000) + 200;
  }

  // Default pricing
  return Math.floor(Math.random() * 5000) + 500;
};

// Simulate realistic price fluctuations for different product categories
export const generatePriceHistory = (basePrice: number, days: number = 30): PricePoint[] => {
  const history: PricePoint[] = [];
  let currentPrice = basePrice;
  const today = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    // Create realistic price variations with seasonal trends
    const seasonalFactor = Math.sin((i / days) * Math.PI * 2) * 0.1 + 1;
    const randomFactor = (Math.random() - 0.5) * 0.15 + 1;
    const trendFactor = Math.max(0.7, 1 - (i / days) * 0.3); // General downward trend

    currentPrice = basePrice * seasonalFactor * randomFactor * trendFactor;

    // Add some occasional price drops (sales events)
    if (Math.random() < 0.05) {
      currentPrice *= 0.8; // 20% discount
    }

    history.push({
      date,
      price: Math.round(currentPrice * 100) / 100
    });
  }

  return history;
};

export const extractProductInfo = (url: string) => {
  const normalizedUrl = normalizeUrlForStore(url);
  const urlLower = normalizedUrl.toLowerCase();

  let store = 'Unknown Store';

  // --- Detect store ---
  if (urlLower.includes('ebay')) store = 'eBay';
  else {
    // Extract store name from domain
    try {
      const hostname = new URL(normalizedUrl).hostname;
      const domainParts = hostname.replace('www.', '').split('.');
      store = domainParts[0].charAt(0).toUpperCase() + domainParts[0].slice(1);
    } catch {
      store = 'eBay';
    }
  }

  // Extract product name from URL
  const productName = extractProductNameFromUrl(normalizedUrl);
  
  // Determine category
  const category = determineCategory(normalizedUrl, productName);
  
  // Generate realistic price
  const basePrice = generateRealisticPrice(category, productName);

  // Get appropriate image based on category
  const getImageForCategory = (category: string): string => {
    const images = {
      'Electronics': 'https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'Clothing': 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'Home & Kitchen': 'https://images.pexels.com/photos/1080721/pexels-photo-1080721.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'Books': 'https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'Sports & Fitness': 'https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'Beauty & Personal Care': 'https://images.pexels.com/photos/3785147/pexels-photo-3785147.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop',
      'General': 'https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop'
    };
    return images[category] || images['General'];
  };

  return {
    name: productName,
    store,
    basePrice,
    imageUrl: getImageForCategory(category)
  };
};
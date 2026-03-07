import { Product } from '../types';

const STORAGE_KEY = 'price_tracker_products';

export const saveProducts = (products: Product[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products, (key, value) => {
      if (key === 'createdAt' || key === 'date') {
        return value instanceof Date ? value.toISOString() : value;
      }
      return value;
    }));
  } catch (error) {
    console.error('Failed to save products:', error);
  }
};

export const loadProducts = (): Product[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const products = JSON.parse(stored);
    return products.map((product: any) => ({
      ...product,
      createdAt: new Date(product.createdAt),
      priceHistory: product.priceHistory.map((point: any) => ({
        ...point,
        date: new Date(point.date)
      }))
    }));
  } catch (error) {
    console.error('Failed to load products:', error);
    return [];
  }
};

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!('Notification' in window)) {
    return false;
  }
  
  if (Notification.permission === 'granted') {
    return true;
  }
  
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  
  return false;
};

export const sendNotification = (title: string, body: string, icon?: string) => {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: icon || '/vite.svg',
      badge: '/vite.svg'
    });
  }
};
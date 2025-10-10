import { format, subDays, subMonths, startOfDay, endOfDay } from 'date-fns';

// Chart.js color palette aligned with Horizop Energy branding
export const CHART_COLORS = {
  primary: '#2979ff',
  secondary: '#ff6b35',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
  indigo: '#6366f1',
  teal: '#14b8a6',
  orange: '#f97316',
  cyan: '#06b6d4',
  lime: '#84cc16',
  emerald: '#10b981',
  rose: '#f43f5e',
  slate: '#64748b',
  gray: '#6b7280',
  zinc: '#71717a',
  neutral: '#737373',
  stone: '#78716c',
  amber: '#f59e0b',
  yellow: '#eab308',
  green: '#22c55e',
  sky: '#0ea5e9',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  fuchsia: '#d946ef'
};

export const CHART_GRADIENTS = {
  primary: ['#2979ff', '#1e40af'],
  secondary: ['#ff6b35', '#ea580c'],
  success: ['#10b981', '#059669'],
  warning: ['#f59e0b', '#d97706'],
  error: ['#ef4444', '#dc2626'],
  info: ['#3b82f6', '#2563eb']
};

// Generate random data for demo purposes
export const generateRandomData = (count: number, min: number = 0, max: number = 100): number[] => {
  return Array.from({ length: count }, () => Math.floor(Math.random() * (max - min + 1)) + min);
};

// Generate time series data
export const generateTimeSeriesData = (days: number, startValue: number = 100): { labels: string[], data: number[] } => {
  const labels: string[] = [];
  const data: number[] = [];
  let currentValue = startValue;

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(new Date(), i);
    labels.push(format(date, 'MMM dd'));
    
    // Add some realistic variation
    const variation = (Math.random() - 0.5) * 20;
    currentValue = Math.max(0, currentValue + variation);
    data.push(Math.round(currentValue));
  }

  return { labels, data };
};

// Generate monthly data
export const generateMonthlyData = (months: number): { labels: string[], data: number[] } => {
  const labels: string[] = [];
  const data: number[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    labels.push(format(date, 'MMM yyyy'));
    data.push(Math.floor(Math.random() * 1000) + 500);
  }

  return { labels, data };
};

// User registration trends data
export const getUserRegistrationTrends = (users: any[]): { labels: string[], data: number[] } => {
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), i);
    return format(date, 'MMM dd');
  }).reverse();

  const registrationCounts = last30Days.map(date => {
    return users.filter(user => {
      const userDate = new Date(user.createdAt || user.created_at);
      // Check if the date is valid before formatting
      if (isNaN(userDate.getTime())) {
        return false;
      }
      return format(userDate, 'MMM dd') === date;
    }).length;
  });

  return {
    labels: last30Days,
    data: registrationCounts
  };
};

// Application status breakdown
export const getApplicationStatusBreakdown = (applications: any[]): { labels: string[], data: number[], colors: string[] } => {
  const statusCounts = applications.reduce((acc, app) => {
    const status = app.status || 'PENDING';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const labels = Object.keys(statusCounts);
  const data = Object.values(statusCounts);
  
  // Define specific colors for each application status
  const statusColors: Record<string, string> = {
    'PENDING': CHART_COLORS.warning,
    'APPROVED': CHART_COLORS.success,
    'REJECTED': CHART_COLORS.error,
    'UNDER_REVIEW': CHART_COLORS.info,
    'ON_HOLD': CHART_COLORS.gray
  };
  
  const colors = labels.map(status => statusColors[status] || CHART_COLORS.gray);

  return { labels, data, colors };
};

// Revenue over time
export const getRevenueOverTime = (orders: any[]): { labels: string[], data: number[] } => {
  const last12Months = Array.from({ length: 12 }, (_, i) => {
    const date = subMonths(new Date(), i);
    return format(date, 'MMM yyyy');
  }).reverse();

  const monthlyRevenue = last12Months.map(month => {
    return orders
      .filter(order => {
        const orderDate = new Date(order.createdAt || order.created_at);
        // Check if the date is valid before formatting
        if (isNaN(orderDate.getTime())) {
          return false;
        }
        return format(orderDate, 'MMM yyyy') === month;
      })
      .reduce((sum, order) => sum + (order.amount || order.totalAmount || order.total_amount || 0), 0);
  });

  return {
    labels: last12Months,
    data: monthlyRevenue
  };
};

// Order fulfillment analytics
export const getOrderFulfillmentAnalytics = (orders: any[]): { labels: string[], data: number[], colors: string[] } => {
  const statusCounts = orders.reduce((acc, order) => {
    const status = order.status || 'PENDING';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const labels = Object.keys(statusCounts);
  const data = Object.values(statusCounts);
  
  // Define specific colors for each order status
  const statusColors: Record<string, string> = {
    'PENDING': CHART_COLORS.warning,
    'CONFIRMED': CHART_COLORS.info,
    'SHIPPED': CHART_COLORS.primary,
    'DELIVERED': CHART_COLORS.success,
    'CANCELLED': CHART_COLORS.error,
    'REFUNDED': CHART_COLORS.gray
  };
  
  const colors = labels.map(status => statusColors[status] || CHART_COLORS.gray);

  return { labels, data, colors };
};

// Partner performance comparison
export const getPartnerPerformanceComparison = (partners: any[], partnerOrders: any[]): { labels: string[], data: number[] } => {
  if (!partners || partners.length === 0) {
    return { labels: ['No Partners'], data: [0] };
  }

  const partnerPerformance = partners.map(partner => {
    const orders = partnerOrders.filter(order => order.partner?.id === partner.id || order.partnerId === partner.id);
    const totalRevenue = orders.reduce((sum, order) => sum + (order.amount || order.totalAmount || 0), 0);
    return {
      name: partner.companyName || partner.company_name || 'Unknown Partner',
      revenue: totalRevenue
    };
  }).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

  // If no revenue data, show partner names with zero values
  if (partnerPerformance.every(p => p.revenue === 0)) {
    return {
      labels: partnerPerformance.map(p => p.name),
      data: partnerPerformance.map(() => 0)
    };
  }

  return {
    labels: partnerPerformance.map(p => p.name),
    data: partnerPerformance.map(p => p.revenue)
  };
};

// Monthly revenue for partners
export const getPartnerMonthlyRevenue = (orders: any[], partnerId?: number): { labels: string[], data: number[] } => {
  const partnerOrders = partnerId 
    ? orders.filter(order => order.partnerId === partnerId)
    : orders;

  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(new Date(), i);
    return format(date, 'MMM yyyy');
  }).reverse();

  const monthlyRevenue = last6Months.map(month => {
    return partnerOrders
      .filter(order => {
        const orderDate = new Date(order.createdAt || order.created_at);
        // Check if the date is valid before formatting
        if (isNaN(orderDate.getTime())) {
          return false;
        }
        return format(orderDate, 'MMM yyyy') === month;
      })
      .reduce((sum, order) => sum + (order.amount || order.totalAmount || order.total_amount || 0), 0);
  });

  return {
    labels: last6Months,
    data: monthlyRevenue
  };
};

// Order volume trends
export const getOrderVolumeTrends = (orders: any[]): { labels: string[], data: number[] } => {
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), i);
    return format(date, 'MMM dd');
  }).reverse();

  const dailyOrders = last30Days.map(date => {
    return orders.filter(order => {
      const orderDate = new Date(order.createdAt || order.created_at);
      // Check if the date is valid before formatting
      if (isNaN(orderDate.getTime())) {
        return false;
      }
      return format(orderDate, 'MMM dd') === date;
    }).length;
  });

  return {
    labels: last30Days,
    data: dailyOrders
  };
};

// Service category breakdown
export const getServiceCategoryBreakdown = (offers: any[]): { labels: string[], data: number[], colors: string[] } => {
  const categoryCounts = offers.reduce((acc, offer) => {
    const category = offer.category || 'OTHER';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const labels = Object.keys(categoryCounts);
  const data = Object.values(categoryCounts);
  const colors = labels.map((_, index) => {
    const colorKeys = Object.keys(CHART_COLORS);
    return CHART_COLORS[colorKeys[index % colorKeys.length] as keyof typeof CHART_COLORS];
  });

  return { labels, data, colors };
};

// Calculate trend percentage
export const calculateTrend = (current: number, previous: number): { value: number, type: 'up' | 'down' | 'stable' | 'new' } => {
  if (previous === 0) {
    if (current > 0) return { value: 100, type: 'up' }; // Show 100% increase when starting from 0
    return { value: 0, type: 'stable' };
  }
  
  const percentage = ((current - previous) / previous) * 100;
  const rounded = Math.round(percentage * 10) / 10;
  
  if (rounded > 0) return { value: rounded, type: 'up' };
  if (rounded < 0) return { value: rounded, type: 'down' }; // Keep negative value for proper display
  return { value: 0, type: 'stable' };
};

// Generate chart dataset with consistent styling
export const createChartDataset = (
  label: string,
  data: number[],
  options: {
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    fill?: boolean;
    tension?: number;
  } = {}
) => {
  return {
    label,
    data,
    backgroundColor: options.backgroundColor || CHART_COLORS.primary,
    borderColor: options.borderColor || CHART_COLORS.primary,
    borderWidth: 2,
    fill: options.fill || false,
    tension: options.tension || 0.4,
    pointBackgroundColor: options.borderColor || CHART_COLORS.primary,
    pointBorderColor: '#ffffff',
    pointBorderWidth: 2,
    pointRadius: 4,
    pointHoverRadius: 6
  };
};

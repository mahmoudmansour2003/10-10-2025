import { User, Product, Order, OrderItem, Comment, SupportRequest, Quote, Reservation, Partner, PartnerOffer, NewsArticle } from '@/services/api';

const randomInt = (min: number, max: number): number => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number, digits: number = 2): number => {
  const val = Math.random() * (max - min) + min;
  return parseFloat(val.toFixed(digits));
};

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const firstNames = ['Alex', 'Sam', 'Jamie', 'Casey', 'Taylor', 'Jordan', 'Avery', 'Riley'];
const lastNames = ['Smith', 'Johnson', 'Brown', 'Williams', 'Jones', 'Garcia', 'Miller', 'Davis'];
const cities = ['Amsterdam', 'Berlin', 'Paris', 'Madrid', 'Rome', 'Lisbon', 'Warsaw', 'Vienna'];
const countries = ['NL', 'DE', 'FR', 'ES', 'IT', 'PT', 'PL', 'AT'];

export function generateMockUsers(count: number = 60): User[] {
  const users: User[] = [];
  for (let i = 1; i <= count; i++) {
    const firstName = pick(firstNames);
    const lastName = pick(lastNames);
    const createdAt = new Date(Date.now() - randomInt(0, 60) * 24 * 60 * 60 * 1000).toISOString();
    users.push({
      id: i,
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
      companyName: `${lastName} Energy BV`,
      role: pick(['INSTALLER', 'DISTRIBUTOR', 'FINANCIAL_CUSTOMER', 'ADMIN'] as User['role'][]),
      emailVerified: Math.random() > 0.2,
      createdAt: createdAt as unknown as any,
    } as unknown as User);
  }
  return users;
}

export function generateMockProducts(count: number = 24): Product[] {
  const types: Product['productType'][] = ['SMART_PLUG', 'FAST_PLUG', 'MOBILE_CHARGER', 'ACCESSORY'];
  const products: Product[] = [];
  for (let i = 1; i <= count; i++) {
    const type = pick(types);
    products.push({
      id: i,
      name: `${type} ${i}`,
      description: `High-quality ${type} product #${i}`,
      price: randomFloat(199, 1499),
      image: `/images/products/${(i % 10) + 1}.jpg`,
      productType: type,
      tag: 'featured',
      path: `/products/${i}`,
      active: Math.random() > 0.05,
      stockQuantity: randomInt(0, 250),
      availableForPurchase: Math.random() > 0.1,
      availableForReservation: Math.random() > 0.2,
      standardShipping: true,
      expressShipping: Math.random() > 0.4,
      standardShippingCost: 9.99,
      expressShippingCost: 19.99,
      features: 'Fast charging, Smart connectivity, Weather resistant'
    });
  }
  return products;
}

export function generateMockOrders(count: number = 120, users?: User[], products?: Product[]): Order[] {
  const statuses: Order['status'][] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const paymentStatuses: Order['paymentStatus'][] = ['PENDING', 'COMPLETED', 'FAILED'];
  const itemsPool = products || generateMockProducts(16);
  const buyers = users || generateMockUsers(40);
  const orders: Order[] = [];
  for (let i = 1; i <= count; i++) {
    const created = new Date(Date.now() - randomInt(0, 365) * 24 * 60 * 60 * 1000);
    const numItems = randomInt(1, 4);
    const orderItems: OrderItem[] = Array.from({ length: numItems }).map((_, idx) => {
      const product = pick(itemsPool);
      const quantity = randomInt(1, 3);
      return {
        id: i * 10 + idx,
        product,
        quantity,
        price: product.price
      } as unknown as OrderItem;
    });
    const totalAmount = orderItems.reduce((sum, it) => sum + it.price * it.quantity, 0);
    orders.push({
      id: i,
      user: pick(buyers),
      totalAmount,
      shippingAddress: `${randomInt(1, 200)} Main St`,
      shippingCity: pick(cities),
      shippingState: '',
      shippingZipCode: `${randomInt(10000, 99999)}`,
      shippingCountry: pick(countries),
      shippingType: Math.random() > 0.7 ? 'EXPRESS' : 'STANDARD',
      shippingCost: Math.random() > 0.7 ? 19.99 : 9.99,
      status: pick(statuses),
      createdAt: created.toISOString(),
      updatedAt: new Date(created.getTime() + randomInt(1, 20) * 3600 * 1000).toISOString(),
      paymentMethod: 'CARD',
      paymentStatus: pick(paymentStatuses),
      orderItems
    } as unknown as Order);
  }
  return orders;
}

export function generateMockComments(count: number = 40, users?: User[]): Comment[] {
  const u = users || generateMockUsers(20);
  const statuses: Comment['status'][] = ['PENDING', 'APPROVED', 'REJECTED'];
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    userId: u[i % u.length].id!,
    user: u[i % u.length],
    content: `This is a mock review #${i + 1}`,
    rating: randomInt(1, 5),
    status: pick(statuses),
    createdAt: new Date(Date.now() - randomInt(0, 90) * 86400000).toISOString(),
  } as unknown as Comment));
}

export function generateMockSupportRequests(count: number = 20, users?: User[]): SupportRequest[] {
  const u = users || generateMockUsers(20);
  const priorities: SupportRequest['priority'][] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
  const statuses: SupportRequest['status'][] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
  const categories: SupportRequest['category'][] = ['TECHNICAL', 'BILLING', 'GENERAL', 'PRODUCT'];
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    userId: u[i % u.length].id!,
    user: u[i % u.length],
    subject: `Issue #${i + 1}`,
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    priority: pick(priorities),
    status: pick(statuses),
    category: pick(categories),
    createdAt: new Date(Date.now() - randomInt(0, 60) * 86400000).toISOString(),
  }));
}

export function generateMockQuotes(count: number = 16): Quote[] {
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    firstName: pick(firstNames),
    lastName: pick(lastNames),
    phoneNumber: `+31 6 ${randomInt(10000000, 99999999)}`,
    email: `lead${i + 1}@example.com`,
    postcode: `${randomInt(1000, 9999)} AB`,
    houseNumber: `${randomInt(1, 120)}`,
    placeName: pick(cities),
    businessOrPrivate: Math.random() > 0.5 ? 'BUSINESS' : 'PRIVATE',
    wallOrPost: Math.random() > 0.5 ? 'WALL' : 'POST',
    dynamicLoadBalancing: Math.random() > 0.5 ? 'YES' : 'NO',
    numberOfCars: `${randomInt(1, 4)}`,
    distanceToMeter: `${randomInt(5, 35)}m`,
    meterBoxAppearance: 'MODERN',
    hasWifi: Math.random() > 0.2 ? 'YES' : 'NO',
    status: pick(['PENDING', 'ESTIMATED', 'APPROVED', 'REJECTED']),
    estimatedPrice: `${randomInt(500, 2500)} EUR`,
    createdAt: new Date(Date.now() - randomInt(0, 45) * 86400000).toISOString(),
  }));
}

export function generateMockReservations(count: number = 20): Reservation[] {
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    firstName: pick(firstNames),
    lastName: pick(lastNames),
    email: `customer${i + 1}@example.com`,
    phoneNumber: `+31 6 ${randomInt(10000000, 99999999)}`,
    companyName: `${pick(lastNames)} Group`,
    productName: `Product ${(i % 10) + 1}`,
    productType: pick(['SMART_PLUG', 'FAST_PLUG', 'MOBILE_CHARGER']),
    estimatedPrice: randomInt(300, 3000),
    status: pick(['PENDING', 'CONFIRMED', 'CANCELLED']),
    requestedDeliveryDate: new Date(Date.now() + randomInt(3, 60) * 86400000).toISOString(),
    deliveryAddress: `${randomInt(1, 200)} Green St, ${pick(cities)}`,
    createdAt: new Date(Date.now() - randomInt(0, 30) * 86400000).toISOString(),
  }));
}

export function generateMockPartners(count: number = 18, users?: User[]): Partner[] {
  const u = users || generateMockUsers(30);
  const statuses: Partner['status'][] = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];
  const types: Partner['businessType'][] = ['INSTALLER', 'DISTRIBUTOR', 'FINANCIAL_CUSTOMER'];
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    user: u[i % u.length],
    companyName: `${pick(lastNames)} Solutions BV`,
    businessType: pick(types),
    contactPerson: `${pick(firstNames)} ${pick(lastNames)}`,
    email: `partner${i + 1}@example.com`,
    phoneNumber: `+31 20 ${randomInt(1000000, 9999999)}`,
    address: `${randomInt(1, 200)} Energy Ave`,
    city: pick(cities),
    state: '',
    zipCode: `${randomInt(1000, 9999)} AB`,
    country: pick(countries),
    businessDescription: 'EV charging and energy solutions',
    experience: `${randomInt(1, 20)} years`,
    certifications: 'ISO 9001, VCA',
    references: 'Reference A, Reference B',
    status: pick(statuses),
    rating: randomFloat(3, 5),
    createdAt: new Date(Date.now() - randomInt(0, 120) * 86400000).toISOString(),
  }));
}

export function generateMockPartnerOffers(count: number = 30, partners?: Partner[]): PartnerOffer[] {
  const p = partners || generateMockPartners(12);
  const categories: PartnerOffer['category'][] = ['CHARGING_STATIONS', 'INSTALLATION', 'MAINTENANCE', 'CONSULTING', 'FINANCING', 'TRAINING', 'SOFTWARE', 'HARDWARE', 'ACCESSORIES', 'CUSTOM_SOLUTIONS'];
  const types: PartnerOffer['offerType'][] = ['PRODUCT', 'SERVICE', 'PACKAGE', 'CONSULTATION', 'MAINTENANCE', 'TRAINING', 'FINANCING', 'CUSTOM'];
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    partner: p[i % p.length],
    title: `Offer #${i + 1}`,
    description: 'Comprehensive EV charging solution',
    shortDescription: 'Fast, reliable, affordable',
    offerType: pick(types),
    category: pick(categories),
    price: Math.random() > 0.3 ? randomInt(200, 5000) : undefined,
    priceType: pick(['FIXED', 'HOURLY', 'PER_UNIT', 'QUOTE_ONLY', 'FREE']),
    serviceArea: 'Benelux',
    availability: 'In stock',
    deliveryTime: `${randomInt(2, 14)} days`,
    warrantyPeriod: Math.random() > 0.5 ? randomInt(6, 36) : undefined,
    isActive: Math.random() > 0.1,
    status: pick(['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED']),
    viewCount: randomInt(10, 500),
    inquiryCount: randomInt(0, 80),
    createdAt: new Date(Date.now() - randomInt(0, 120) * 86400000).toISOString(),
  } as unknown as PartnerOffer));
}

export function generateMockNewsArticles(count: number = 8): NewsArticle[] {
  const categories: NewsArticle['category'][] = ['PRODUCTS', 'EVENTS', 'PARTNERSHIPS', 'UPDATES', 'GENERAL', 'TECHNICAL', 'SUSTAINABILITY', 'MARKET'];
  const statuses: NewsArticle['status'][] = ['PUBLISHED', 'PUBLISHED', 'PUBLISHED', 'PUBLISHED', 'PUBLISHED']; // Mostly published
  
  return Array.from({ length: count }).map((_, i) => ({
    id: i + 1,
    title: `Horizop Energy ${i === 0 ? 'Launches New Smart Charging Technology' : i === 1 ? 'Partners with Major European Utilities' : i === 2 ? 'Expands to 15 New Cities' : `News Update ${i + 1}`}`,
    slug: `horizop-energy-${i === 0 ? 'launches-smart-charging' : i === 1 ? 'partners-european-utilities' : i === 2 ? 'expands-15-cities' : `news-update-${i + 1}`}`,
    summary: i === 0 ? 'Revolutionary AI-powered charging stations that adapt to grid conditions and user preferences.' : 
             i === 1 ? 'Strategic partnerships with leading European utility companies to accelerate EV adoption.' :
             i === 2 ? 'Horizop Energy announces expansion to 15 new European cities, bringing sustainable charging solutions to more communities.' :
             `This is a sample news article ${i + 1} about Horizop Energy's latest developments in sustainable energy solutions.`,
    content: i === 0 ? 'Horizop Energy today announced the launch of its next-generation smart charging technology that uses artificial intelligence to optimize charging times and reduce energy costs for EV owners. The new system can predict grid demand and automatically adjust charging schedules to minimize costs while ensuring vehicles are ready when needed.' :
             i === 1 ? 'Horizop Energy has formed strategic partnerships with three major European utility companies to accelerate the deployment of EV charging infrastructure across the continent. These partnerships will bring reliable, sustainable charging solutions to millions of European drivers.' :
             i === 2 ? 'Horizop Energy is excited to announce its expansion to 15 new European cities, bringing our innovative charging solutions to more communities. This expansion represents a significant step forward in our mission to make sustainable transportation accessible to everyone.' :
             `This is the full content of news article ${i + 1}. It contains detailed information about Horizop Energy's latest initiatives, technological advancements, and commitment to sustainable energy solutions. The article covers various aspects of the company's operations and future plans.`,
    authorId: 1,
    category: categories[i % categories.length],
    status: statuses[i % statuses.length],
    isFeatured: i < 3, // First 3 articles are featured
    publishedAt: new Date(Date.now() - (i * 2) * 86400000).toISOString(), // Published in the last few days
    views: randomInt(50, 500),
    likes: randomInt(5, 50),
    isDeleted: false,
    createdAt: new Date(Date.now() - (i * 2 + 1) * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - (i * 2) * 86400000).toISOString()
  }));
}

export function getMockDashboardStats() {
  const users = generateMockUsers(60);
  const products = generateMockProducts(24);
  const orders = generateMockOrders(120, users, products);
  const comments = generateMockComments(40, users);
  const support = generateMockSupportRequests(20, users);
  const quotes = generateMockQuotes(16);
  const reservations = generateMockReservations(20);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
  const lowStockProducts = products.filter(p => p.stockQuantity < 10).length;

  return {
    totalUsers: users.length,
    totalOrders: orders.length,
    totalRevenue: Math.round(totalRevenue),
    pendingOrders,
    totalProducts: products.length,
    lowStockProducts,
    totalQuotes: quotes.length,
    pendingQuotes: quotes.filter(q => (q.status || 'PENDING') === 'PENDING').length,
    totalReservations: reservations.length,
    pendingReservations: reservations.filter(r => (r.status || 'PENDING') === 'PENDING').length,
    totalComments: comments.length,
    pendingComments: comments.filter(c => c.status === 'PENDING').length,
    totalSupportRequests: support.length,
    openSupportRequests: support.filter(s => s.status === 'OPEN').length,
  };
}

export function getMockEnhancedDashboardStats() {
  const base = getMockDashboardStats();
  return {
    ...base,
    monthlyRevenue: Math.round(base.totalRevenue / 12),
    monthlyOrders: Math.round(base.totalOrders / 12),
    monthlyUsers: Math.round(base.totalUsers / 12),
    averageOrderValue: Math.round((base.totalRevenue / Math.max(1, base.totalOrders)) * 100) / 100,
    topSellingProducts: ['FAST_PLUG 1', 'SMART_PLUG 3', 'MOBILE_CHARGER 2'],
    recentActivity: ['New user registered', 'Order #102 confirmed', 'Support ticket resolved']
  };
}



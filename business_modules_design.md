# BizWrapped AI - Business Modules Technical Design

## Kenya's Top 4 Small-Scale Business Modules

### Module Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    BizWrapped AI Platform                    │
│                     (Core System)                            │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┬──────────────┐
        │              │              │              │
        ▼              ▼              ▼              ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│   Module 1   │ │   Module 2   │ │   Module 3   │ │   Module 4   │
│              │ │              │ │              │ │              │
│ Dairy Farming│ │ Retail Shop  │ │ Mama Mboga   │ │ Salon/Barber │
│   (Mziwa)    │ │   (Duka)     │ │  (Grocery)   │ │   (Salon)    │
└──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘
```

### Selected Business Types

1. **🥛 Dairy Farming (Mziwa)** - Agricultural production business
2. **🏪 Retail Shop (Duka)** - General merchandise retail
3. **🥬 Mama Mboga (Grocery/Vegetables)** - Fresh produce retail
4. **💇 Salon/Barbershop** - Service-based business

**Future Modules** (can be added later):
- Butchery
- Hardware Store
- Restaurant/Hotel
- M-Pesa Agent
- Mitumba (Second-hand clothes)
- Boda Boda (Motorcycle taxi)
- Car Wash
- Cybercafé

---

## 1. Module 1: Dairy Farming (Mziwa) 🥛

### Business Context
- **Target**: Small-scale dairy farmers (5-50 cows)
- **Location**: Nakuru, Nyandarua, Kiambu, Nyeri
- **Key Challenge**: Tracking milk production, expenses, and profitability

### Module Features

#### 1.1 Milk Production Tracking
```javascript
{
  module: "dairy",
  tracking: {
    daily_production: {
      date: "2025-11-20",
      morning_collection: 80,  // liters
      evening_collection: 75,  // liters
      total_daily: 155,
      rejected_milk: 2,
      quality_grade: "A"
    },
    cow_records: [
      {
        cow_id: "COW001",
        cow_name: "Malkia",
        breed: "Friesian",
        morning_yield: 12,
        evening_yield: 10,
        health_status: "healthy"
      }
    ]
  }
}
```

#### 1.2 Sales Channels
```javascript
{
  sales: [
    {
      channel: "cooperative",  // cooperative, direct, processor
      buyer: "Githunguri Dairy Co-op",
      quantity: 100,  // liters
      price_per_liter: 45,
      total: 4500,
      payment_status: "paid"
    },
    {
      channel: "direct",
      buyer: "Local customers",
      quantity: 55,
      price_per_liter: 60,
      total: 3300,
      payment_status: "paid"
    }
  ]
}
```

#### 1.3 Farm Expenses
```javascript
{
  expenses: {
    feeds: {
      item: "Dairy meal",
      quantity_kg: 100,
      cost: 4500,
      date: "2025-11-20"
    },
    veterinary: {
      service: "Vaccination",
      cost: 2000,
      date: "2025-11-15"
    },
    labor: {
      type: "Casual worker",
      cost: 1500,
      date: "2025-11-20"
    },
    utilities: {
      item: "Water bill",
      cost: 800
    }
  }
}
```

#### 1.4 Dairy-Specific Analytics

**AI Insights**:
- Milk production trends (seasonal patterns)
- Cost per liter analysis
- Profitability by sales channel
- Optimal feeding recommendations
- Cow performance comparison
- Disease outbreak predictions

**Database Schema**:
```javascript
// dairy_production collection
{
  _id: ObjectId,
  user_id: ObjectId,
  date: ISODate("2025-11-20"),
  morning_collection: 80,
  evening_collection: 75,
  total_liters: 155,
  quality_grade: "A",
  rejected: 2,
  cows: [
    {
      cow_id: "COW001",
      name: "Malkia",
      breed: "Friesian",
      morning_yield: 12,
      evening_yield: 10,
      health: "healthy"
    }
  ],
  expenses: {
    feeds: 4500,
    veterinary: 2000,
    labor: 1500,
    utilities: 800
  },
  sales: [
    {
      channel: "cooperative",
      quantity: 100,
      price: 45,
      amount: 4500
    }
  ],
  profit_margin: 45.5,
  created_at: ISODate()
}
```

#### 1.5 Dairy Dashboard Components

```typescript
// DairyDashboard.tsx
interface DairyMetrics {
  today_production: number;
  avg_production: number;
  total_cows: number;
  active_cows: number;
  revenue_today: number;
  cost_per_liter: number;
  profit_margin: number;
  best_performer: string;
}

// Key cards
- Today's Production (liters)
- Revenue (KES)
- Active Cows
- Cost per Liter
- Profit Margin %
- Top Producing Cow

// Charts
- Production trend (7 days)
- Sales channel breakdown
- Expense categories
- Cow performance comparison
```

---

## 2. Module 2: Retail Shop (Duka) 🏪

### Business Context
- **Target**: Small retail shops selling household items
- **Location**: Urban and rural areas nationwide
- **Key Challenge**: Inventory management, credit tracking

### Module Features

#### 2.1 Inventory Management
```javascript
{
  module: "retail",
  inventory: {
    products: [
      {
        product_id: "PROD001",
        name: "Unga wa Dola 2kg",
        category: "food",
        buying_price: 180,
        selling_price: 200,
        current_stock: 45,
        reorder_level: 10,
        supplier: "Unga Limited"
      },
      {
        product_id: "PROD002",
        name: "Blue Band 500g",
        category: "food",
        buying_price: 280,
        selling_price: 320,
        current_stock: 8,
        reorder_level: 5,
        supplier: "Wholesaler"
      }
    ]
  }
}
```

#### 2.2 Sales with Credit Tracking
```javascript
{
  sales: {
    transaction_id: "TXN001",
    date: "2025-11-20T14:30:00Z",
    items: [
      {
        product: "Unga wa Dola 2kg",
        quantity: 2,
        unit_price: 200,
        total: 400
      },
      {
        product: "Blue Band 500g",
        quantity: 1,
        unit_price: 320,
        total: 320
      }
    ],
    total_amount: 720,
    payment_type: "credit",  // cash, mpesa, credit
    customer: {
      name: "Mama Njeri",
      phone: "+254712345678",
      credit_limit: 5000,
      outstanding_balance: 1200
    },
    amount_paid: 0,
    balance: 720
  }
}
```

#### 2.3 Credit Management
```javascript
{
  credit_customers: [
    {
      customer_id: "CUST001",
      name: "Mama Njeri",
      phone: "+254712345678",
      credit_limit: 5000,
      outstanding_balance: 1920,
      last_payment: "2025-11-15",
      days_overdue: 5,
      status: "active"  // active, warning, blocked
    }
  ],
  credit_settings: {
    max_credit_days: 30,
    warning_threshold: 3000,
    block_threshold: 5000
  }
}
```

#### 2.4 Retail-Specific Analytics

**AI Insights**:
- Fast-moving vs slow-moving products
- Optimal stock levels by product
- Credit risk analysis
- Best customers by revenue
- Profit margin by category
- Seasonal demand patterns
- Reorder recommendations

**Database Schema**:
```javascript
// retail_sales collection
{
  _id: ObjectId,
  user_id: ObjectId,
  transaction_id: "TXN001",
  date: ISODate("2025-11-20"),
  items: [
    {
      product_id: ObjectId,
      product_name: "Unga wa Dola 2kg",
      quantity: 2,
      buying_price: 180,
      selling_price: 200,
      profit: 40
    }
  ],
  subtotal: 720,
  payment_type: "credit",
  customer_id: ObjectId,
  amount_paid: 0,
  balance: 720,
  profit_margin: 11.1,
  created_at: ISODate()
}

// retail_customers collection
{
  _id: ObjectId,
  user_id: ObjectId,
  name: "Mama Njeri",
  phone: "+254712345678",
  credit_limit: 5000,
  outstanding_balance: 1920,
  total_purchases: 45000,
  last_purchase: ISODate(),
  status: "active",
  payment_history: [
    {
      date: ISODate("2025-11-15"),
      amount: 3000,
      method: "mpesa"
    }
  ]
}
```

#### 2.5 Retail Dashboard Components

```typescript
// RetailDashboard.tsx
interface RetailMetrics {
  today_sales: number;
  total_products: number;
  low_stock_items: number;
  credit_outstanding: number;
  cash_sales: number;
  credit_sales: number;
  profit_today: number;
  overdue_customers: number;
}

// Key cards
- Today's Sales (KES)
- Products in Stock
- Low Stock Alerts
- Credit Outstanding (KES)
- Profit Today
- Overdue Payments

// Charts
- Daily sales trend
- Payment methods breakdown
- Top selling products
- Category performance
- Credit vs Cash ratio

// Tables
- Low stock alerts
- Overdue customers
- Today's transactions
```

---

## 3. Module 3: Mama Mboga (Grocery/Vegetables) 🥬

### Business Context
- **Target**: Fresh produce vendors (vegetables, fruits)
- **Location**: Markets, roadside stalls, residential areas
- **Key Challenge**: Perishable inventory, daily price fluctuations

### Module Features

#### 3.1 Daily Stock Purchase
```javascript
{
  module: "mama_mboga",
  daily_purchase: {
    date: "2025-11-20",
    market: "Wakulima Market",
    items: [
      {
        product: "Tomatoes",
        quantity_kg: 20,
        buying_price_per_kg: 80,
        total_cost: 1600,
        expected_selling_price: 120
      },
      {
        product: "Sukuma Wiki",
        bunches: 50,
        buying_price_per_bunch: 10,
        total_cost: 500,
        expected_selling_price: 20
      },
      {
        product: "Onions",
        quantity_kg: 15,
        buying_price_per_kg: 100,
        total_cost: 1500,
        expected_selling_price: 140
      }
    ],
    transport_cost: 200,
    total_investment: 3800
  }
}
```

#### 3.2 Daily Sales Tracking
```javascript
{
  daily_sales: {
    date: "2025-11-20",
    sales: [
      {
        product: "Tomatoes",
        quantity_sold_kg: 18,
        price_per_kg: 120,
        revenue: 2160
      },
      {
        product: "Sukuma Wiki",
        bunches_sold: 45,
        price_per_bunch: 20,
        revenue: 900
      }
    ],
    total_revenue: 3060,
    remaining_stock: [
      {
        product: "Tomatoes",
        remaining_kg: 2,
        condition: "good"
      },
      {
        product: "Sukuma Wiki",
        remaining_bunches: 5,
        condition: "wilting"
      }
    ]
  }
}
```

#### 3.3 Wastage Tracking
```javascript
{
  wastage: {
    date: "2025-11-20",
    items: [
      {
        product: "Tomatoes",
        quantity_kg: 2,
        reason: "spoiled",
        cost_loss: 160
      },
      {
        product: "Sukuma Wiki",
        bunches: 5,
        reason: "wilted",
        cost_loss: 50
      }
    ],
    total_loss: 210,
    wastage_percentage: 5.5
  }
}
```

#### 3.4 Mama Mboga Analytics

**AI Insights**:
- Best products by profit margin
- Optimal buying quantities (minimize wastage)
- Price trend predictions
- Seasonal demand patterns
- Weather impact on sales
- Best selling days/times
- Wastage reduction tips

**Database Schema**:
```javascript
// mama_mboga_daily collection
{
  _id: ObjectId,
  user_id: ObjectId,
  date: ISODate("2025-11-20"),
  location: "Ngara Market",
  purchases: [
    {
      product: "Tomatoes",
      quantity_kg: 20,
      buying_price: 80,
      cost: 1600,
      selling_price: 120
    }
  ],
  sales: [
    {
      product: "Tomatoes",
      sold_kg: 18,
      price: 120,
      revenue: 2160,
      profit: 720
    }
  ],
  wastage: [
    {
      product: "Tomatoes",
      wasted_kg: 2,
      loss: 160,
      reason: "spoiled"
    }
  ],
  expenses: {
    transport: 200,
    stall_fee: 100
  },
  summary: {
    total_investment: 3800,
    total_revenue: 3060,
    total_expenses: 300,
    wastage_loss: 210,
    net_profit: -1250,
    profit_margin: -32.9
  },
  created_at: ISODate()
}
```

#### 3.5 Mama Mboga Dashboard

```typescript
// MamaMbogaDashboard.tsx
interface MamaMbogaMetrics {
  today_investment: number;
  today_revenue: number;
  profit_loss: number;
  wastage_ksh: number;
  wastage_percent: number;
  best_product: string;
  remaining_stock_value: number;
}

// Key cards
- Today's Investment
- Revenue
- Profit/Loss
- Wastage (KES & %)
- Remaining Stock Value
- Best Product

// Charts
- Daily profit trend (7 days)
- Product performance
- Wastage by product
- Revenue vs Investment

// Alerts
- High wastage products
- Low profit margins
- Best buying days
```

---

## 4. Module 4: Salon/Barbershop 💇

### Business Context
- **Target**: Small salons and barbershops
- **Location**: Urban and semi-urban areas
- **Key Challenge**: Service tracking, inventory (products), staff performance

### Module Features

#### 4.1 Service Tracking
```javascript
{
  module: "salon",
  services: {
    available_services: [
      {
        service_id: "SRV001",
        name: "Haircut (Men)",
        duration_minutes: 30,
        price: 200,
        category: "barbering"
      },
      {
        service_id: "SRV002",
        name: "Braids",
        duration_minutes: 180,
        price: 1500,
        category: "styling"
      },
      {
        service_id: "SRV003",
        name: "Pedicure",
        duration_minutes: 45,
        price: 800,
        category: "beauty"
      }
    ]
  }
}
```

#### 4.2 Daily Appointments/Walk-ins
```javascript
{
  daily_transactions: [
    {
      transaction_id: "TXN001",
      date: "2025-11-20T10:00:00Z",
      customer: {
        name: "Jane Wanjiku",
        phone: "+254722334455",
        is_regular: true
      },
      services: [
        {
          service: "Braids",
          stylist: "Mary",
          price: 1500,
          duration: 180
        }
      ],
      products_used: [
        {
          product: "Braiding hair",
          quantity: 2,
          cost: 400
        }
      ],
      total: 1500,
      payment_method: "mpesa"
    },
    {
      transaction_id: "TXN002",
      date: "2025-11-20T14:00:00Z",
      customer: {
        name: "John Kamau",
        phone: "+254733445566",
        is_regular: false
      },
      services: [
        {
          service: "Haircut (Men)",
          stylist: "Peter",
          price: 200,
          duration: 30
        }
      ],
      total: 200,
      payment_method: "cash"
    }
  ]
}
```

#### 4.3 Product Inventory
```javascript
{
  products: [
    {
      product_id: "PROD001",
      name: "Relaxer",
      category: "chemicals",
      quantity: 5,
      unit: "bottles",
      cost_price: 800,
      selling_price: 1200,
      reorder_level: 2
    },
    {
      product_id: "PROD002",
      name: "Braiding hair",
      category: "accessories",
      quantity: 20,
      unit: "packs",
      cost_price: 200,
      selling_price: 300,
      reorder_level: 5
    }
  ]
}
```

#### 4.4 Staff Performance
```javascript
{
  staff: [
    {
      staff_id: "STAFF001",
      name: "Mary",
      role: "Hairstylist",
      commission_rate: 30,  // percentage
      daily_performance: {
        date: "2025-11-20",
        services_completed: 5,
        revenue_generated: 6000,
        commission_earned: 1800
      }
    },
    {
      staff_id: "STAFF002",
      name: "Peter",
      role: "Barber",
      commission_rate: 40,
      daily_performance: {
        date: "2025-11-20",
        services_completed: 12,
        revenue_generated: 2400,
        commission_earned: 960
      }
    }
  ]
}
```

#### 4.5 Salon Analytics

**AI Insights**:
- Peak hours/days analysis
- Most profitable services
- Staff performance comparison
- Customer retention rate
- Average service time optimization
- Product usage vs revenue
- Seasonal service trends
- Pricing optimization recommendations

**Database Schema**:
```javascript
// salon_transactions collection
{
  _id: ObjectId,
  user_id: ObjectId,
  transaction_id: "TXN001",
  date: ISODate("2025-11-20T10:00:00Z"),
  customer: {
    name: "Jane Wanjiku",
    phone: "+254722334455",
    is_regular: true,
    visit_count: 15
  },
  services: [
    {
      service_id: ObjectId,
      service_name: "Braids",
      stylist_id: ObjectId,
      stylist_name: "Mary",
      price: 1500,
      duration: 180,
      commission: 450
    }
  ],
  products_used: [
    {
      product_id: ObjectId,
      name: "Braiding hair",
      quantity: 2,
      cost: 400
    }
  ],
  total_revenue: 1500,
  product_cost: 400,
  staff_commission: 450,
  net_profit: 650,
  payment_method: "mpesa",
  created_at: ISODate()
}

// salon_staff collection
{
  _id: ObjectId,
  user_id: ObjectId,
  name: "Mary",
  phone: "+254700123456",
  role: "Hairstylist",
  specialties: ["braids", "weaving", "styling"],
  commission_rate: 30,
  hire_date: ISODate("2024-01-15"),
  is_active: true,
  performance_stats: {
    total_services: 450,
    total_revenue: 675000,
    avg_rating: 4.8,
    customer_favorites: 25
  }
}
```

#### 4.6 Salon Dashboard

```typescript
// SalonDashboard.tsx
interface SalonMetrics {
  today_revenue: number;
  services_completed: number;
  active_customers: number;
  top_stylist: string;
  avg_service_time: number;
  product_sales: number;
  commission_owed: number;
  peak_hour: string;
}

// Key cards
- Today's Revenue
- Services Completed
- Active Customers
- Top Stylist
- Avg Wait Time
- Commission Due

// Charts
- Revenue trend (7 days)
- Service popularity
- Staff performance
- Peak hours heatmap
- Customer retention

// Tables
- Today's appointments
- Staff schedule
- Top services
- Regular customers
```

---

## 5. Core Platform (Shared Across All Modules)

### 5.1 User Registration with Module Selection

```typescript
// Registration flow
interface RegistrationData {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone: string;
  business: {
    name: string;
    type: "dairy" | "retail" | "mama_mboga" | "salon";  // Module selection
    location: string;
  };
}

// After registration, load appropriate module
```

### 5.2 Unified Database Structure

```javascript
// users collection
{
  _id: ObjectId,
  email: "user@example.com",
  password_hash: "...",
  first_name: "John",
  last_name: "Doe",
  phone: "+254712345678",
  business: {
    name: "Doe Dairy Farm",
    type: "dairy",  // dairy, retail, mama_mboga, salon
    location: "Nakuru",
    module_config: {
      features_enabled: ["production_tracking", "sales", "analytics"],
      custom_fields: {}
    }
  },
  subscription: {
    plan: "free",  // free, basic, premium
    start_date: ISODate(),
    features: []
  },
  created_at: ISODate()
}
```

### 5.3 Module-Specific Collections

```
Collections per module:

Dairy:
- dairy_production
- dairy_cows
- dairy_expenses

Retail:
- retail_sales
- retail_customers
- retail_inventory

Mama Mboga:
- mama_mboga_daily
- mama_mboga_purchases
- mama_mboga_wastage

Salon:
- salon_transactions
- salon_staff
- salon_services
```

### 5.4 Shared Collections

```
- users
- analytics (AI insights for all modules)
- reports (wrapped reports for all)
- notifications
```

---

## 6. API Endpoints by Module

### 6.1 Dairy Module Endpoints

```
POST   /api/dairy/production     - Record daily production
GET    /api/dairy/production     - Get production records
POST   /api/dairy/cows           - Add cow
GET    /api/dairy/cows           - Get cow records
PUT    /api/dairy/cows/:id       - Update cow
GET    /api/dairy/analytics      - Dairy-specific analytics
```

### 6.2 Retail Module Endpoints

```
POST   /api/retail/sales         - Record sale
GET    /api/retail/sales         - Get sales
POST   /api/retail/customers     - Add customer
GET    /api/retail/customers     - Get customers (credit)
PUT    /api/retail/customers/:id - Update customer credit
GET    /api/retail/credit        - Get credit summary
POST   /api/retail/payment       - Record payment
```

### 6.3 Mama Mboga Endpoints

```
POST   /api/mboga/daily          - Record daily operations
GET    /api/mboga/daily          - Get daily records
POST   /api/mboga/purchase       - Log market purchase
POST   /api/mboga/sale           - Record sale
POST   /api/mboga/wastage        - Log wastage
GET    /api/mboga/analytics      - Profit/loss analysis
```

### 6.4 Salon Endpoints

```
POST   /api/salon/service        - Record service
GET    /api/salon/services       - Get service list
POST   /api/salon/appointment    - Book appointment
GET    /api/salon/appointments   - Get appointments
POST   /api/salon/staff          - Add staff
GET    /api/salon/staff          - Get staff list
GET    /api/salon/staff/:id/performance - Staff performance
```

---

## 7. Gemini AI Integration by Module

### 7.1 Module-Specific Prompts

```python
class ModuleAIService:
    def __init__(self, module_type):
        self.module = module_type
        self.model = genai.GenerativeModel('gemini-pro')
    
    def get_insights(self, business_data):
        """Generate module-specific insights"""
        
        prompts = {
            "dairy": self._dairy_prompt(business_data),
            "retail": self._retail_prompt(business_data),
            "mama_mboga": self._mboga_prompt(business_data),
            "salon": self._salon_prompt(business_data)
        }
        
        return self._generate(prompts[self.module])
    
    def _dairy_prompt(self, data):
        return f"""
        Analyze this dairy farm data:
        - Daily Production: {data['production']} liters
        - Number of Cows: {data['cows']}
        - Cost per liter: KES {data['cost_per_liter']}
        - Selling price: KES {data['price_per_liter']}
        
        Provide:
        1. Production efficiency assessment
        2. Cost optimization suggestions
        3. Feeding recommendations
        4. Revenue improvement tips
        
        Focus on Kenyan dairy farming context.
        """
    
    def _retail_prompt(self, data):
        return f"""
        Analyze this retail shop (duka) data:
        - Daily Sales: KES {data['daily_sales']}
        - Inventory Value: KES {data['inventory_value']}
        - Credit Outstanding: KES {data['credit_outstanding']}
        - Top Products: {data['top_products']}
        
        Provide:
        1. Stock management advice
        2. Credit risk analysis
        3. Product mix recommendations
        4. Profit margin improvements
        
        Context: Small Kenyan retail shop.
        """
    
    def _mboga_prompt(self, data):
        return f"""
        Analyze mama mboga (vegetable vendor) data:
        - Daily Investment: KES {data['investment']}
        - Revenue: KES {data['revenue']}
        - Wastage: {data['wastage_percent']}%
        - Best products: {data['best_products']}
        
        Provide:
        1. Wastage reduction strategies
        2. Optimal buying quantities
        3. Pricing recommendations
        4. Product selection advice
        
        Consider Kenyan fresh produce market dynamics.
        """
    
    def _salon_prompt(self, data):
        return f"""
        Analyze salon/barbershop data:
        - Daily Services: {data['services_count']}
        - Revenue: KES {data['revenue']}
        - Top Services: {data['top_services']}
        - Staff Count: {data['staff_count']}
        
        Provide:
        1. Service optimization advice
        2. Pricing strategy
        3. Staff performance tips
        4. Customer retention ideas
        
        Context: Small Kenyan salon/barbershop.
        """
```

---

## 8. Frontend Module Components

### 8.1 Module Selection on Registration

```typescript
// components/ModuleSelector.tsx
const modules = [
  {
    id: 'dairy',
    name: 'Dairy Farming (Mziwa)',
    icon: '🥛',
    description: 'Track milk production, cow records, and farm expenses',
    features: ['Production tracking', 'Cow management', 'Sales channels']
  },
  {
    id: 'retail',
    name: 'Retail Shop (Duka)',
    icon: '🏪',
    description: 'Manage inventory, sales, and customer credit',
    features: ['Inventory management', 'Credit tracking', 'Sales reports']
  },
  {
    id: 'mama_mboga',
    name: 'Mama Mboga (Vegetables)',
    icon: '🥬',
    description: 'Track daily purchases, sales, and minimize wastage',
    features: ['Daily operations', 'Wastage tracking', 'Profit analysis']
  },
  {
    id: 'salon',
    name: 'Salon/Barbershop',
    icon: '💇',
    description: 'Manage services, appointments, and staff performance',
    features: ['Service tracking', 'Appointments', 'Staff management']
  }
];

export default function ModuleSelector({ onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {modules.map(module => (
        <div 
          key={module.id}
          onClick={() => onSelect(module.id)}
          className="p-6 border-2 rounded-lg cursor-pointer hover:border-green-500"
        >
          <div className="text-4xl mb-4">{module.icon}</div>
          <h3 className="text-xl font-bold mb-2">{module.name}</h3>
          <p className="text-gray-600 mb-4">{module.description}</p>
          <ul className="space-y-1">
            {module.features.map(feature => (
              <li key={feature} className="text-sm text-gray-500">
                ✓ {feature}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
```

### 8.2 Dynamic Dashboard Loading

```typescript
// app/(dashboard)/page.tsx
'use client';

import { useAuth } from '@/context/AuthContext';
import DairyDashboard from '@/components/modules/DairyDashboard';
import RetailDashboard from '@/components/modules/RetailDashboard';
import MamaMbogaDashboard from '@/components/modules/MamaMbogaDashboard';
import SalonDashboard from '@/components/modules/SalonDashboard';

export default function Dashboard() {
  const { user } = useAuth();
  
  const moduleComponents = {
    dairy: DairyDashboard,
    retail: RetailDashboard,
    mama_mboga: MamaMbogaDashboard,
    salon: SalonDashboard
  };
  
  const DashboardComponent = moduleComponents[user?.business?.type];
  
  if (!DashboardComponent) {
    return <div>Please select a business module</div>;
  }
  
  return <DashboardComponent />;
}
```

---

## 9. Wrapped Report Customization by Module

### 9.1 Module-Specific Highlights

```python
def generate_wrapped_by_module(user_id, year, module_type):
    """Generate wrapped report based on business module"""
    
    if module_type == "dairy":
        highlights = [
            {"emoji": "🥛", "label": "Total Milk Production", "value": f"{data['total_liters']} liters"},
            {"emoji": "🐄", "label": "Most Productive Cow", "value": data['best_cow']},
            {"emoji": "💰", "label": "Total Revenue", "value": f"KES {data['revenue']}"},
            {"emoji": "📈", "label": "Growth", "value": f"+{data['growth']}%"}
        ]
    
    elif module_type == "retail":
        highlights = [
            {"emoji": "💵", "label": "Total Sales", "value": f"KES {data['total_sales']}"},
            {"emoji": "📦", "label": "Products Sold", "value": data['units_sold']},
            {"emoji": "🏆", "label": "Best Product", "value": data['top_product']},
            {"emoji": "👥", "label": "Loyal Customers", "value": data['regulars']}
        ]
    
    elif module_type == "mama_mboga":
        highlights = [
            {"emoji": "🥬", "label": "Days Operated", "value": data['days']},
            {"emoji": "💰", "label": "Total Profit", "value": f"KES {data['profit']}"},
            {"emoji": "⚡", "label": "Best Day", "value": data['best_day']},
            {"emoji": "🌟", "label": "Top Product", "value": data['top_product']}
        ]
    
    elif module_type == "salon":
        highlights = [
            {"emoji": "✂️", "label": "Services Delivered", "value": data['services']},
            {"emoji": "👨‍👩‍👧‍👦", "label": "Happy Customers", "value": data['customers']},
            {"emoji": "💇", "label": "Most Popular Service", "value": data['top_service']},
            {"emoji": "⭐", "label": "Top Stylist", "value": data['top_stylist']}
        ]
    
    return generate_wrapped_report(highlights)
```

---

## 10. Implementation Roadmap

### Phase 1: Core Platform (Weeks 1-2)
- [ ] User authentication
- [ ] Module selection interface
- [ ] Basic dashboard layout
- [ ] Database schema setup

### Phase 2: Dairy Module (Weeks 3-4)
- [ ] Production tracking
- [ ] Cow records
- [ ] Sales channels
- [ ] Basic analytics

### Phase 3: Retail Module (Weeks 5-6)
- [ ] Inventory management
- [ ] Sales recording
- [ ] Credit tracking
- [ ] Customer management

### Phase 4: Mama Mboga Module (Weeks 7-8)
- [ ] Daily operations tracking
- [ ] Wastage monitoring
- [ ] Profit/loss calculations
- [ ] Product recommendations

### Phase 5: Salon Module (Weeks 9-10)
- [ ] Service tracking
- [ ] Appointment system
- [ ] Staff management
- [ ] Performance analytics

### Phase 6: AI & Reports (Weeks 11-12)
- [ ] Gemini AI integration
- [ ] Module-specific insights
- [ ] Wrapped report generator
- [ ] Recommendations engine

---

## 11. Future Module Ideas

### Potential Additions:
1. **Butchery** 🥩 - Meat sales, cold storage, pricing
2. **Hardware Store** 🔨 - Building materials, bulk orders
3. **Restaurant/Hotel** 🍽️ - Menu management, orders, kitchen
4. **M-Pesa Agent** 💳 - Float management, commissions
5. **Mitumba** 👕 - Bale tracking, pricing, sales
6. **Boda Boda** 🏍️ - Trip tracking, fuel, maintenance
7. **Car Wash** 🚗 - Service packages, customer cars
8. **Cyber Café** 💻 - Computer time, printing, services
9. **Pharmacy** 💊 - Prescription tracking, expiry management
10. **Poultry Farming** 🐔 - Egg/meat production, feeds

---

## Summary

**4 Core Modules:**
1. ✅ **Dairy Farming** - Production, cows, sales
2. ✅ **Retail Shop** - Inventory, credit, sales
3. ✅ **Mama Mboga** - Fresh produce, wastage, daily profit
4. ✅ **Salon/Barbershop** - Services, staff, appointments

**Module Architecture:**
- Each module has specific data models
- Shared core platform (auth, analytics, reports)
- Module-specific AI prompts
- Customized dashboards
- Tailored insights and recommendations

**Scalability:**
- Easy to add new modules
- Modular code structure
- Shared infrastructure
- Business type drives features

---

**Document Version**: 1.0  
**Date**: November 20, 2025  
**Author**: Ian Kabura Ngugi

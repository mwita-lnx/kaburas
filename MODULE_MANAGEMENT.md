# Module Management System

## Overview
The BizWrapped AI platform now supports **multi-module management**, allowing users to add and remove business modules from a single dashboard. This provides flexibility for businesses that operate multiple types of operations.

## Features

### ✅ Multi-Module Support
- Users can now have multiple business modules active simultaneously
- Add new modules on-demand
- Remove modules they no longer need
- Data for each module is preserved even when removed

### ✅ Comprehensive Dashboard
- **Main Dashboard** (`/dashboard`): Module hub showing all active and available modules
- **Individual Module Dashboards**: Each module has its dedicated dashboard
  - Dairy: `/dashboard/dairy`
  - Retail: `/dashboard/retail`
  - Mama Mboga: `/dashboard/mama-mboga`
  - Salon: `/dashboard/salon`

### ✅ Beautiful Module Showcase
- Card-based UI with module icons and colors
- Feature lists for each module
- Hover effects and smooth transitions
- Quick stats showing active modules, available modules, and total features

## Backend API

### New Endpoints

#### Get User's Modules
```
GET /api/auth/modules
Authorization: Bearer <token>

Response:
{
  "modules": ["dairy", "retail"],
  "primary_module": "dairy"
}
```

#### Add Module
```
POST /api/auth/modules/add
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "module": "retail"
}

Response:
{
  "message": "Module retail added successfully",
  "modules": ["dairy", "retail"]
}
```

#### Remove Module
```
POST /api/auth/modules/remove
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "module": "retail"
}

Response:
{
  "message": "Module retail removed successfully",
  "modules": ["dairy"]
}
```

### Database Schema Update

The user schema now includes a `modules` array in the business object:

```javascript
{
  _id: ObjectId,
  email: String,
  password: String,
  first_name: String,
  last_name: String,
  phone: String,
  business: {
    name: String,
    type: String,           // Primary module (for backwards compatibility)
    location: String,
    modules: [String],      // NEW: Array of active modules
    module_config: Object
  },
  created_at: Date,
  updated_at: Date
}
```

## Frontend Components

### Main Dashboard (`/app/dashboard/page.tsx`)

**Features:**
- Displays all 4 available modules
- Shows active modules with "Remove" button
- Shows inactive modules with "+ Add Module" button
- Quick stats: Active modules, Available modules, Total features
- Click "Open Dashboard" to navigate to specific module

**Visual Design:**
- Active modules: Bright borders, full color, prominent icons
- Inactive modules: Muted colors, gray borders, hover effects
- Background gradients that glow on hover
- Responsive grid layout (1 column mobile, 2 tablet, 3 desktop)

### Individual Module Pages

Each module has its own route:
```
/dashboard/dairy       -> Dairy Dashboard
/dashboard/retail      -> Retail Dashboard
/dashboard/mama-mboga  -> Mama Mboga Dashboard
/dashboard/salon       -> Salon Dashboard
```

### Navigation
- Logo and business name in header (both link back to main dashboard)
- "My Wrapped" button for year-end reports
- User info and logout button
- Sticky navigation on scroll

## Module Details

### 🥛 Dairy Farming (dairy)
**Color**: Blue gradient
**Features**:
- Cow Management
- Production Tracking
- Sales Recording
- AI Insights

### 🏪 Retail Shop (retail)
**Color**: Green gradient
**Features**:
- Inventory
- Sales
- Credit Management
- Customer Records

### 🥬 Mama Mboga (mama_mboga)
**Color**: Purple gradient
**Features**:
- Purchase Tracking
- Sales Recording
- Wastage Control
- Profit Analysis

### 💇 Salon/Barbershop (salon)
**Color**: Pink gradient
**Features**:
- Appointments
- Services
- Staff Management
- Transactions

## User Experience Flow

### 1. Login
User logs in with credentials → Redirected to main dashboard

### 2. Main Dashboard View
```
┌─────────────────────────────────────────────┐
│  Welcome back, [Name]! 👋                   │
│  Manage your business modules...            │
├─────────────────────────────────────────────┤
│  Your Active Modules                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐   │
│  │  Dairy   │ │  Retail  │ │   ...    │   │
│  │ [Remove] │ │ [Remove] │ │ [Remove] │   │
│  │  [Open]  │ │  [Open]  │ │  [Open]  │   │
│  └──────────┘ └──────────┘ └──────────┘   │
├─────────────────────────────────────────────┤
│  Add More Modules                            │
│  ┌──────────┐ ┌──────────┐                 │
│  │   Salon  │ │  Mboga   │                 │
│  │  [+ Add] │ │  [+ Add] │                 │
│  └──────────┘ └──────────┘                 │
├─────────────────────────────────────────────┤
│  Stats: Active: 2 | Available: 2 |  ...    │
└─────────────────────────────────────────────┘
```

### 3. Adding a Module
1. Click "+ Add Module" on desired module card
2. API call to add module
3. Module moves to "Active Modules" section
4. Success feedback

### 4. Removing a Module
1. Click "Remove" on active module card
2. Confirmation dialog appears
3. If confirmed, API call to remove module
4. Module moves to "Add More Modules" section
5. **Note**: Cannot remove the only active module

### 5. Opening Module Dashboard
1. Click "Open Dashboard" on any active module
2. Navigate to specific module's dashboard
3. Work within that module's features
4. Click logo or business name to return to main dashboard

## Benefits

### For Users
- **Flexibility**: Manage multiple business types from one account
- **Scalability**: Add modules as business grows
- **Organization**: Separate dashboards for each business type
- **Data Preservation**: Removing a module doesn't delete data

### For Developers
- **Modular Architecture**: Easy to add new modules
- **Clean Separation**: Each module is independent
- **Backwards Compatible**: Existing single-module users work seamlessly
- **Scalable**: Database schema supports unlimited modules

## Technical Implementation

### State Management
- React `useState` for local module state
- Fetch modules on component mount
- Optimistic UI updates on add/remove

### API Integration
```typescript
// Fetch modules
const fetchModules = async () => {
  const response = await fetch('/api/auth/modules', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await response.json();
  setActiveModules(data.modules);
};

// Add module
const handleAddModule = async (moduleId: string) => {
  await fetch('/api/auth/modules/add', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ module: moduleId })
  });
  await fetchModules(); // Refresh
};

// Remove module
const handleRemoveModule = async (moduleId: string) => {
  await fetch('/api/auth/modules/remove', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ module: moduleId })
  });
  await fetchModules(); // Refresh
};
```

### Routing
Using Next.js 14 App Router:
```
app/
├── dashboard/
│   ├── page.tsx           (Main module hub)
│   ├── dairy/
│   │   └── page.tsx      (Dairy module)
│   ├── retail/
│   │   └── page.tsx      (Retail module)
│   ├── mama-mboga/
│   │   └── page.tsx      (Mama Mboga module)
│   └── salon/
│       └── page.tsx      (Salon module)
```

## Validation Rules

1. **Add Module**:
   - Module must be valid type (dairy, retail, mama_mboga, salon)
   - Module must not already be active
   - User must be authenticated

2. **Remove Module**:
   - Module must exist in user's active modules
   - Cannot remove the only active module
   - User must be authenticated

3. **Access Module Dashboard**:
   - User must have module in their active modules (frontend check)
   - Backend validates on each API request

## Future Enhancements

- [ ] Module permissions and roles
- [ ] Module-specific settings
- [ ] Cross-module analytics
- [ ] Module bundles/packages
- [ ] Module recommendations based on usage
- [ ] Drag-and-drop module ordering
- [ ] Module favorites/pinning
- [ ] Quick-switch between modules (dropdown)

## Migration Notes

For existing users with single module:
- Automatic migration on first login
- `business.modules` will be populated with `[business.type]`
- `business.type` remains as primary module
- No action required from users

## Security Considerations

- All module management endpoints require JWT authentication
- User can only add/remove modules from their own account
- Data isolation: Each module's data is tied to user_id
- Removing a module doesn't delete data (can be re-added)
- Input validation on module type

## Performance Optimizations

- Modules fetched once on dashboard load
- Optimistic UI updates
- Minimal re-renders with React state
- Lazy loading of module-specific components
- Cached module routes

---

**Built with ❤️ for flexible business management**

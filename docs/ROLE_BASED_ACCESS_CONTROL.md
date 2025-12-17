# 🔐 Role-Based Access Control (RBAC) System

## Role Hierarchy

### 🧑‍💼 1️⃣ Normal User (Customer)
**Role Value:** `user` (default)

#### ✅ Permissions:
- Account creation and login
- Profile update (name, email, mobile, addresses)
- Browse and search products
- Add/remove items from cart
- Place orders (Cash on Delivery / Online payment)
- View order history
- Track orders
- Add reviews and ratings (optional)

#### ❌ Restrictions:
- Cannot add, edit, or delete products
- Cannot change order status
- Cannot access admin panel
- Cannot manage other users

---

### 🧑‍🔧 2️⃣ Admin (Shop Staff / Manager)
**Role Value:** `admin`

#### ✅ Permissions:
- All user permissions
- Access admin dashboard
- Product management:
  - Add new products
  - Edit existing products
  - Update stock levels
  - Upload product images/videos
- Category and brand management
- Order management:
  - View all orders
  - Change order status (Pending → Confirmed → Shipped → Delivered)
  - View order details and customer info
- Customer support:
  - View customer information
  - Respond to customer inquiries
- View sales reports (daily/weekly)
- Approve/reject manual payment verifications

#### ❌ Restrictions:
- Cannot create or delete admin accounts
- Cannot access super admin panel
- Cannot change user roles
- Cannot modify site-wide settings
- Cannot manage payment gateway settings
- Cannot delete users

---

### 👑 3️⃣ Super Admin (Owner / System Controller)
**Role Value:** `super-admin`

#### ✅ Permissions:
- All admin permissions
- **User Management:**
  - View all users
  - Create admin accounts
  - Delete user accounts
  - Change user roles (user ↔ admin ↔ super-admin)
- **Admin Management:**
  - Promote users to admin
  - Demote admins to users
  - Create new super-admin accounts
- **Full System Access:**
  - Complete sales reports and analytics
  - Website settings (logo, theme, banners)
  - Payment gateway configuration
  - Delivery settings
  - Coupon and discount rules
  - Security settings
  - System logs and monitoring

#### ❌ Restrictions:
- Cannot change their own role (security measure)

---

## API Endpoints and Access Control

### User Endpoints (No auth required)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login

### Customer Endpoints (Require `protect` middleware)
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/orders` - Place order
- `GET /api/orders/my-orders` - View own orders

### Admin Endpoints (Require `protect` + `admin` middleware)
- `GET /api/admin/permissions` - Check permissions
- `GET /api/admin/orders` - View all orders
- `PUT /api/admin/orders/:id` - Update order status
- `GET /api/admin/products` - View all products
- `POST /api/admin/products` - Add product
- `PUT /api/admin/products/:id` - Edit product
- `GET /api/admin/users` - View all users
- `GET /api/admin/users/:id` - View user details
- `PUT /api/admin/manual-payments/:orderId/verify` - Verify payment

### Super Admin Endpoints (Require `protect` + `superAdmin` middleware)
- `PUT /api/admin/users/:id/role` - Change user role
- `DELETE /api/admin/users/:id` - Delete user
- (Future: Website settings, payment config, etc.)

---

## How to Create Super Admin

### Method 1: Using Script (Recommended)

```bash
# Navigate to backend server directory
cd backend/server

# Run the script with email or mobile number
node make-super-admin.js user@gmail.com
# OR
node make-super-admin.js 01712345678
```

**Example Output:**
```
✅ MongoDB Connected
✅ Successfully promoted to Super Admin!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 Name: John Doe
📧 Email: john@gmail.com
📱 Mobile: 01712345678
👑 Role: super-admin
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Method 2: Direct Database Update

```javascript
// Using MongoDB shell or Compass
db.users.updateOne(
    { email: "user@gmail.com" },
    { $set: { role: "super-admin" } }
)
```

### Method 3: Using API (Super Admin Only)

```bash
# Only existing super-admin can do this
PUT /api/admin/users/:userId/role
{
  "role": "super-admin"
}
```

---

## Frontend Integration

### Check User Role:
```javascript
import { useAuth } from '../context/AuthContext';

function AdminComponent() {
    const { user } = useAuth();
    
    const isSuperAdmin = user?.role === 'super-admin';
    const isAdmin = user?.role === 'admin' || user?.role === 'super-admin';
    const isUser = user?.role === 'user';
    
    return (
        <>
            {isSuperAdmin && <SuperAdminPanel />}
            {isAdmin && <AdminPanel />}
            {isUser && <CustomerDashboard />}
        </>
    );
}
```

### Fetch Permissions:
```javascript
const response = await axios.get('/api/admin/permissions', {
    headers: { Authorization: `Bearer ${token}` }
});

const { permissions } = response.data;

if (permissions.canManageUsers) {
    // Show user management UI
}

if (permissions.canChangeRoles) {
    // Show role change dropdown
}
```

---

## Security Best Practices

1. **Token-Based Authentication:**
   - JWT tokens store user ID
   - User role fetched from database on each request
   - Cannot be tampered by client

2. **Middleware Chain:**
   ```javascript
   router.put('/users/:id/role', protect, superAdmin, handler);
   // protect: Verifies user is logged in
   // superAdmin: Verifies user role is 'super-admin'
   ```

3. **Self-Protection:**
   - Users cannot change their own role
   - Users cannot delete their own account
   - Prevents accidental lockouts

4. **Database-Level Validation:**
   - Role enum in User model: `['user', 'admin', 'super-admin']`
   - Invalid roles rejected at database level

---

## Role Management Guidelines

### Creating Admins:
1. User registers normally (gets `user` role)
2. Super Admin promotes user to `admin` via API or script
3. Admin can now access admin dashboard

### Promoting to Super Admin:
⚠️ **Use cautiously!** Super Admin has full system access.
1. Only existing Super Admin can create new Super Admins
2. Use the `make-super-admin.js` script for first Super Admin
3. Recommended: Keep maximum 2-3 Super Admins

### Demoting Users:
```bash
# Change admin back to user
PUT /api/admin/users/:userId/role
{
  "role": "user"
}
```

---

## Testing the System

### Test User Login:
```javascript
POST /api/auth/login
{
  "email": "customer@gmail.com",
  "password": "Test@123"
}
// Should get token and role: "user"
```

### Test Admin Access:
```javascript
GET /api/admin/orders
// With admin token: ✅ Success
// With user token: ❌ 403 Forbidden
```

### Test Super Admin Access:
```javascript
PUT /api/admin/users/:id/role
{
  "role": "admin"
}
// With super-admin token: ✅ Success
// With admin token: ❌ 403 Forbidden
```

---

## Troubleshooting

### Issue: Cannot access admin panel
- Verify user role: `GET /api/auth/me`
- Check role is `admin` or `super-admin`
- Verify JWT token is valid

### Issue: Role change not working
- Only Super Admin can change roles
- Check API endpoint uses `superAdmin` middleware
- Verify you're not trying to change your own role

### Issue: First Super Admin creation
```bash
# Use the make-super-admin.js script
cd backend/server
node make-super-admin.js your-email@gmail.com
```

---

## Future Enhancements

- [ ] Permission-based access (granular permissions)
- [ ] Role templates
- [ ] Activity logging for role changes
- [ ] Email notifications on role changes
- [ ] Two-factor authentication for Super Admin
- [ ] Role expiration dates
- [ ] Department-based admin roles

---

**Last Updated:** December 17, 2025  
**Version:** 1.0.0

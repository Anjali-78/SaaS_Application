# Multi-Tenant SaaS Notes Application

A comprehensive multi-tenant SaaS application for managing notes with role-based access control and subscription management, built with Next.js and deployed on Vercel.

## 🏗️ Architecture Overview

### Multi-Tenancy Approach: Shared Schema with Tenant ID

This application implements **shared schema multi-tenancy** using a single database with tenant isolation through tenant ID columns. This approach was chosen for the following reasons:

**Advantages:**
- **Cost-effective**: Single database instance reduces infrastructure costs
- **Simplified maintenance**: One database to backup, monitor, and maintain
- **Easy scaling**: Can handle moderate to large numbers of tenants efficiently
- **Cross-tenant analytics**: Enables reporting and analytics across all tenants
- **Simplified deployment**: Single database connection and configuration

**Implementation Details:**
- All data models include a `tenantId` foreign key
- Database queries are automatically filtered by tenant ID
- JWT tokens include tenant context for security
- Strict tenant isolation enforced at the API level

**Alternative Approaches Considered:**
- **Database-per-tenant**: Would be more isolated but significantly more expensive and complex to manage
- **Schema-per-tenant**: Similar to database-per-tenant but with shared database instance

## 🚀 Features

### Multi-Tenancy
- ✅ Support for multiple tenants (Acme and Globex)
- ✅ Strict data isolation between tenants
- ✅ Tenant-specific user management
- ✅ Tenant-aware API endpoints

### Authentication & Authorization
- ✅ JWT-based authentication
- ✅ Role-based access control (Admin/Member)
- ✅ Secure password hashing with bcrypt
- ✅ Token expiration and validation

### Subscription Management
- ✅ Free Plan: Limited to 3 notes per tenant
- ✅ Pro Plan: Unlimited notes
- ✅ Admin-only upgrade functionality
- ✅ Real-time subscription limit enforcement

### Notes Management
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Tenant-isolated note storage
- ✅ User attribution for notes
- ✅ Timestamps and metadata

### API Features
- ✅ RESTful API design
- ✅ CORS enabled for external access
- ✅ Comprehensive error handling
- ✅ Health check endpoint

## 🧪 Test Accounts

The following test accounts are pre-configured (password: `password`):

| Email | Role | Tenant | Plan |
|-------|------|--------|------|
| admin@acme.test | Admin | Acme | Free |
| user@acme.test | Member | Acme | Free |
| admin@globex.test | Admin | Globex | Free |
| user@globex.test | Member | Globex | Free |

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Notes Management
- `GET /api/notes` - List all notes for tenant
- `POST /api/notes` - Create new note
- `GET /api/notes/:id` - Get specific note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note

### Tenant Management
- `POST /api/tenants/:slug/upgrade` - Upgrade tenant to Pro (Admin only)

### System
- `GET /api/health` - Health check endpoint

## 🛠️ Technology Stack

- **Frontend**: Next.js 14, React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Authentication**: JWT with bcrypt password hashing
- **Deployment**: Vercel
- **Styling**: Tailwind CSS

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Local Development

1. **Clone and install dependencies:**
```bash
git clone <repository-url>
cd saas-application
npm install
```

2. **Set up the database:**
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed the database with test data
npm run seed
```

3. **Start the development server:**
```bash
npm run dev
```

4. **Access the application:**
- Open [http://localhost:3000](http://localhost:3000)
- Use the test accounts provided above

### Environment Variables

For production deployment, set the following environment variable:
```bash
JWT_SECRET=your-secure-jwt-secret-key
```

## 🚀 Deployment on Vercel

### Automatic Deployment
1. Connect your GitHub repository to Vercel
2. Vercel will automatically detect Next.js and deploy
3. Set environment variables in Vercel dashboard
4. The application will be available at your Vercel URL

### Manual Deployment
```bash
# Build the application
npm run build

# Deploy to Vercel
npx vercel --prod
```

### Database Setup for Production
For production, you'll need to:
1. Set up a production database (PostgreSQL recommended)
2. Update the Prisma schema datasource URL
3. Run migrations and seed data

## 🔒 Security Features

- **Tenant Isolation**: All queries filtered by tenant ID
- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-based Access**: Admin/Member role enforcement
- **CORS Configuration**: Controlled cross-origin access
- **Input Validation**: Request validation and sanitization

## 📊 Database Schema

```prisma
model Tenant {
  id        Int      @id @default(autoincrement())
  slug      String   @unique
  name      String
  plan      String   @default("FREE")
  users     User[]
  notes     Note[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      String
  tenantId  Int
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  notes     Note[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Note {
  id        Int      @id @default(autoincrement())
  title     String?
  content   String
  tenantId  Int
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  createdBy Int
  user      User     @relation(fields: [createdBy], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

## 🧪 Testing the Application

### Manual Testing Steps

1. **Login with different accounts:**
   - Test admin vs member access
   - Verify tenant isolation

2. **Notes Management:**
   - Create, read, update, delete notes
   - Verify notes are tenant-specific

3. **Subscription Limits:**
   - Create 3 notes with Free plan
   - Attempt to create 4th note (should fail)
   - Upgrade to Pro plan
   - Verify unlimited note creation

4. **API Testing:**
   - Test all endpoints with proper authentication
   - Verify CORS functionality
   - Test health endpoint

### Automated Testing
```bash
# Run health check
curl https://your-app.vercel.app/api/health

# Test login
curl -X POST https://your-app.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@acme.test","password":"password"}'
```

## 🔧 Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run seed         # Seed database with test data
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema changes to database
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For support or questions, please open an issue in the GitHub repository.
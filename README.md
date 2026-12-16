# KhelaHobe — Sports & Gaming Venue Booking Platform

<p align="center">
  <strong>Discover. Book. Play.</strong>
  <br />
  A web-based sports and gaming venue booking platform built to simplify how people discover sports facilities, reserve playing spaces, and manage venue operations in Bangladesh.
</p>

<p align="center">
  <a href="https://khela-hobe-two.vercel.app/">Live Application</a> •
</p>

---

## Overview

**KhelaHobe** is a full-stack sports and gaming venue booking platform designed to connect customers with sports facilities and gaming spaces across Bangladesh.

The platform provides a centralized marketplace where customers can explore venues, check availability, book playing resources, manage reservations, and share reviews. Venue owners can manage their facilities, resources, schedules, and bookings, while the Super Admin oversees platform operations and maintains the overall system.

KhelaHobe follows a role-based architecture with three primary user roles:

- **Customer** — Explores activities and approved venues, checks resource availability, books playing spaces, manages their own bookings and profile, and submits reviews after eligible bookings.
- **Venue Owner** — Manages their venues, resources, activity allocations, operating hours, blocked slots, customer bookings, and payment verification.
- **Super Admin** — Oversees platform administration by approving or rejecting venue submissions; adding and managing activities and areas; reviewing and approving activity and area requests; managing customer and venue owner accounts; and moderating customer reviews (hide, restore, or delete).

## Demo Access

Visitors can explore KhelaHobe using the available **Customer** and **Venue Owner** accounts.

### Super Admin Access

To explore the Super Admin Dashboard, use the following demo credentials:

| Field | Credentials |
|---|---|
| **Email** | `khelahobesuperadmin@gmail.com` |
| **Password** | `KhelaHobeSuperAdminAcessIsThis007!` |

**Note:** KhelaHobe is currently a prototype, and all accounts and platform content are demo data created for demonstration purposes. Super Admin registration is restricted and is only available during the initial administrator setup.

Visitors are requested **not to add, modify, or delete any data** on the platform, as this may affect the existing demonstration environment.

Thank you for exploring KhelaHobe!

## Key Features

### 1. Customer Portal

Customers can explore sports facilities and manage their booking activities.

- Browse available sports and gaming activities.
- Explore approved venues and view venue details.
- View available resources, facilities, images, and pricing.
- Check resource availability and available time slots.
- Book playing resources based on available schedules.
- View booking history and individual booking details.
- Track booking and payment statuses.
- Cancel eligible pending bookings.
- Submit, update, and delete venue reviews.
- Manage personal profile information and account settings.
- Change account password.

### 2. Venue Owner Portal

Venue owners have access to a dedicated dashboard for managing their venue operations.

- View an owner dashboard with relevant statistics.
- Create and manage venues.
- Submit requests for activities or areas that are not yet available.
- Manage venue resources and hourly pricing.
- Upload venue and resource images using Cloudinary.
- Configure venue operating hours.
- Create and manage blocked time slots.
- View and manage customer bookings.
- Verify advance payments and manage booking confirmations.
- Manage resource-specific games for Gaming Hub facilities.
- View customer reviews.
- Manage profile information and account settings.

### 3. Super Admin Portal

The Super Admin has administrative control over the platform.

- View platform dashboard statistics.
- Manage customer and venue owner accounts.
- View user details and account information.
- Suspend and reactivate user accounts.
- Review, approve, and manage venue submissions.
- Manage sports categories and activities.
- Manage geographical areas and locations.
- Review and manage activity requests submitted by owners.
- Review and manage area requests submitted by owners.
- Moderate customer reviews, including hiding, restoring, and deleting reviews.
- Manage Super Admin profile and account settings.

Super Admin access is restricted to an authorized account. Public registration does not allow users to create Super Admin accounts.

---

## Booking & Availability System

KhelaHobe uses a structured booking system to manage resource availability and prevent overlapping reservations.

### Booking Workflow

1. A customer selects an approved venue.
2. The customer chooses an available resource.
3. The system retrieves available dates and time slots.
4. The customer selects a valid booking duration and start time.
5. The booking is created with a `PENDING` status.
6. The customer provides the required advance payment.
7. The venue owner verifies the payment.
8. The booking is confirmed after successful verification.

### Booking Rules

| Rule | Configuration |
|---|---|
| Minimum booking duration | 60 minutes |
| Booking duration increments | 30 minutes |
| Start-time interval | 15 minutes |
| Advance payment | 50% |
| Default advance booking window | 7 days |
| Pricing model | Per hour |
| Application timezone | Asia/Dhaka (UTC+06:00) |

Additional booking behavior:

- Pending bookings temporarily reserve their selected slots.
- Expired pending bookings are handled by the booking lifecycle.
- Confirmed and completed bookings are protected against overlapping reservations.
- Customers can cancel pending bookings.
- The advance payment is non-refundable under the defined cancellation policy.
- Expired confirmed bookings are automatically marked completed by a background server-side check.

**Note:** Advance payment verification is handled through the owner workflow. The project does not advertise an integrated online payment gateway.

---

## Sports & Gaming Categories

The platform organizes activities into two main categories:

| Category | Activities |
|---|---|
| Indoor | Badminton, Table Tennis, Gaming Hub |
| Outdoor | Football, Cricket, Basketball |

Gaming Hub games are managed separately at the resource level. Venue owners can configure games such as FIFA and eFootball for their gaming resources.

---

## Application Architecture

KhelaHobe follows a client-server architecture.

```text
                  KhelaHobe
                      |
          +-----------+-----------+
          |                       |
     React Frontend          Express Backend
          |                       |
     React Router          RESTful API Routes
          |                       |
     Axios API Client      Controllers & Services
          |                       |
          |                 Middleware & Validation
          |                       |
          +---------- API --------+
                                  |
                         PostgreSQL Database
                                  |
                         Cloudinary Storage
```

### Core Domain Structure

```text
Category
   |
   └── Activity
          |
          └── Venue
                 |
                 └── Resource
                        |
                        ├── Availability
                        ├── Operating Hours
                        ├── Blocked Slots
                        ├── Resource Games
                        └── Bookings
```

### Location Hierarchy

```text
Division
   |
   └── District
          |
          └── Area
                 |
                 └── Venue
```

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| JavaScript (ES Modules) | Application programming language |
| React 19 | Component-based user interface |
| Vite 8 | Frontend development and build tooling |
| Tailwind CSS 4 | Utility-first styling |
| React Router 7 | Client-side routing |
| Axios | HTTP requests and API integration |
| Motion | UI animations and transitions |
| Lucide React | Interface icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express 5 | Backend framework |
| JavaScript (ES Modules) | Server-side programming |
| PostgreSQL | Relational database |
| node-pg-migrate | Database schema migrations |
| pg | PostgreSQL database client |
| JWT | Authentication tokens |
| bcrypt | Password hashing |
| Multer | File upload handling |
| Cloudinary SDK | Image storage and management |
| Helmet | HTTP security headers |
| CORS | Cross-origin request handling |
| express-rate-limit | Request rate limiting |
| file-type | File type detection |
| dotenv | Environment variable configuration |

### Database & Storage

- **Neon PostgreSQL** — Hosted relational database.
- **Cloudinary** — Venue and resource image storage.
- **node-pg-migrate** — Version-controlled database migrations.

### Deployment & Development Tools

- **Vercel** — Frontend hosting and deployment.
- **Render** — Backend hosting and deployment.
- **Git & GitHub** — Version control and source code management.
- **Postman** — API development and testing.
- **VS Code** — Development environment.

---

## Project Structure

```text
KhelaHobe/
│
├── backend/
│   ├── migrations/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── customer/
│   │   │   ├── owner/
│   │   │   └── super-admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

## Getting Started

Follow these instructions to run KhelaHobe locally.

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- Git
- PostgreSQL database or a Neon PostgreSQL connection
- Cloudinary account for image uploads

### 1. Clone the Repository

```bash
git clone https://github.com/Mabsas/KhelaHobe.git

cd KhelaHobe
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the `backend` directory.

Configure the following environment variables:

```env
PORT=5000
NODE_ENV=development

DATABASE_URL=your_postgresql_connection_string

JWT_SECRET=your_secure_jwt_secret

FRONTEND_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Run database migrations:

```bash
npm run migrate
```

Start the backend development server:

```bash
npm run dev
```

The backend should now be available at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend

npm install
```

Create a `.env` file inside the `frontend` directory:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Start the frontend development server:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

### 4. Production Deployment

The production application uses the following services:

| Component | Hosting / Service |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| Image Storage | Cloudinary |

Production environment variables must be configured in the respective hosting dashboards. Never commit `.env` files, database credentials, API secrets, or JWT secrets to GitHub.

---

## Authentication & Security

KhelaHobe implements role-based authentication and authorization.

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected frontend routes.
- Backend role-based authorization middleware.
- Separate access permissions for Customer, Owner, and Super Admin.
- Server-side validation of registration and login inputs.
- Public registration restricted to Customer and Owner roles.
- Super Admin account provisioned privately rather than through public registration.
- HTTP security headers through Helmet.
- Rate limiting support.
- Environment-based configuration for sensitive credentials.

Frontend route protection is complemented by backend authorization checks; access to administrative endpoints requires an authenticated Super Admin account.

---

## Database Management

The application uses PostgreSQL to manage:

- User accounts and roles.
- Categories and activities.
- Divisions, districts, and areas.
- Venues and venue images.
- Resources and resource images.
- Operating hours and blocked slots.
- Bookings and payment records.
- Reviews and moderation.
- Owner activity and area requests.
- Facilities and resource games.

Database schema changes are managed through `node-pg-migrate`.

---

## API Overview

The backend exposes RESTful API endpoints under:

```text
/api/v1
```

Main API groups include:

| API Group | Purpose |
|---|---|
| `/auth` | Registration, login, profile and account management |
| `/public` | Public venue information |
| `/activities` | Public activity information |
| `/locations` | Location hierarchy |
| `/bookings` | Customer booking operations |
| `/owner` | Venue and resource management, availability, and owner bookings |
| `/super-admin` | Administrative user and platform operations |
| `/venues` | Venue-related review and availability operations |

For implementation details, refer to the backend route files in the repository.

---

## Future Improvements

Potential areas for future development include:

- Integrated online payment gateway.
- Customer and owner notification improvements.
- Additional platform analytics and reporting.
- Expanded automated testing and monitoring.
- Further performance and accessibility improvements.

---

## Contributing

Contributions, suggestions, and feedback are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a new feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request describing your changes.

---

## Author

**Md A. B Siddique Alam**

GitHub: [@Mabsas](https://github.com/Mabsas)

Project Repository: [KhelaHobe](https://github.com/Mabsas/KhelaHobe)

---

## License

No license has currently been specified for this repository. All rights are reserved by the project owner unless a license is added.

---

<p align="center">
  <strong>KhelaHobe — Discover Your Game. Book Your Space. Play Your Way.</strong>
</p>

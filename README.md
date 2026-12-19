# ♻️ ReLoop Market

### A Digital Marketplace for Reusable Materials and Sustainable Exchange

**Reuse. Resell. Reimagine.**

## 📌 About the Project

ReLoop Market is a web-based reusable materials marketplace designed to connect material suppliers and buyers through a unified digital platform.

The platform enables suppliers to list reusable materials, buyers to discover and request available materials, and network verifiers to oversee business verification and listing-related activities.

ReLoop Market promotes a circular economy by encouraging material reuse, reducing waste, and supporting sustainable resource management.

## 🎯 Project Objectives

- Promote the reuse of materials and resources.
- Connect suppliers and buyers through a digital marketplace.
- Simplify the process of listing and discovering reusable materials.
- Enable structured material exchange requests and approvals.
- Support transparent and verifiable material handovers.
- Encourage sustainable consumption and circular economy practices.

## 👥 User Roles

### 1. Supplier
- Register and log in as a supplier.
- Create and manage material listings.
- Upload material images.
- View incoming exchange requests.
- Respond to buyer requests and counteroffers.
- Manage exchanges and handover activities.

### 2. Buyer
- Register and log in as a buyer.
- Browse available reusable materials.
- Search and filter material listings.
- Submit material exchange requests.
- Accept or reject counteroffers.
- Track exchange activities and notifications.

### 3. Network Verifier
- Access the verifier dashboard.
- Review business profiles.
- Manage business verification status.
- Review reported listings and their statuses.

## ✨ Key Features

- **Role-Based Authentication:** Separate access for suppliers, buyers and network verifiers.
- **Material Listings:** Create, view, update and delete reusable material listings.
- **Material Discovery:** Search materials and explore category-based listings.
- **Exchange Requests:** Buyers can request materials from suppliers.
- **Counteroffers:** Support negotiation through counteroffers.
- **Exchange Management:** Handle exchange scheduling, rescheduling and cancellation.
- **Handover Verification:** Upload and manage proof of material handovers.
- **Listing Reports:** Report inappropriate or problematic listings.
- **Notifications:** View notifications and manage read status.
- **Circularity Reports:** Access material reuse statistics and completed exchange information.
- **Business Verification:** Support business profile verification workflows.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Axios
- React Router DOM
- Lucide React Icons

### Backend
- Java 17
- Spring Boot
- Spring Web MVC
- Spring Data JPA
- Spring Security
- JWT Authentication
- Maven
- Lombok
- Springdoc OpenAPI

### Database
- MySQL

### Deployment
- Frontend: Vercel
- Backend: Render
- Database: Aiven MySQL

## 🏗️ Project Architecture

```text
ReLoop Market
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── pages/
│       ├── App.jsx
│       ├── App.css
│       ├── api.js
│       └── main.jsx
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/reloop/market/
│   │   │   │   ├── config/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dto/
│   │   │   │   ├── exceptions/
│   │   │   │   ├── filters/
│   │   │   │   ├── models/
│   │   │   │   ├── repos/
│   │   │   │   └── services/
│   │   │   └── resources/
│   │   └── test/
│   └── pom.xml
│
├── database/
│   └── schema.sql
│
├── docs/
│   ├── Architecture-diagram.png
│   ├── ER_Diagram.png
│   └── Usecase_Diagram.png
│
└── README.md
```

## 🔄 Major Business Workflow

1. A supplier registers and logs into the platform.
2. The supplier creates a reusable material listing with its details and images.
3. A buyer browses available materials.
4. The buyer submits an exchange request.
5. The supplier reviews the request and responds.
6. Both parties can negotiate through counteroffers.
7. Once an exchange is agreed upon, the exchange is scheduled.
8. The material handover is recorded with supporting proof.
9. Exchange information contributes to circularity reporting.

## 🗄️ Database Design

The project includes a MySQL database schema with the following core tables:

| Table | Purpose |
|---|---|
| users | User account information |
| business_profiles | Business verification details |
| material_listings | Reusable material information |
| listing_images | Material listing images |
| exchange_requests | Buyer exchange requests |
| exchanges | Agreed exchange details |
| handover_proofs | Material handover records |
| listing_flags | Reported listing information |

Database schema: `database/schema.sql`

## 🚀 Getting Started

### Prerequisites

- Java 17 or compatible JDK
- Node.js and npm
- MySQL
- Git
- VS Code or Spring Tools for Eclipse

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ReLoop_Market-main
```

### 2. Setup the Database

1. Start your MySQL server.
2. Create the `reloop_market` database.
3. Execute the SQL script:

```sql
SOURCE database/schema.sql;
```

4. Configure the database connection using environment variables.

### 3. Run the Backend

Navigate to the backend directory:

```bash
cd backend
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

Alternatively, use the Maven wrapper:

```bash
mvnw.cmd spring-boot:run
```

The backend runs on port `8080` by default.

### 4. Run the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔗 REST API Modules

The backend exposes REST APIs through the following modules:

| Module | Base endpoint |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Business Profiles | `/api/business-profiles` |
| Material Listings | `/api/listings` |
| Exchange Requests | `/api/exchange-requests` |
| Exchanges | `/api/exchanges` |
| Handover Proofs | `/api/handover-proofs` |
| Listing Images | `/api/listing-images` |
| Listing Reports | `/api/listing-flags` |
| Notifications | `/api/notifications` |
| Circularity Reports | `/api/reports/circularity` |

API documentation is configured using Springdoc OpenAPI.

## 📊 Project Documentation

The repository includes the following design documents:

- Architecture Diagram – `docs/Architecture-diagram.png`
- Entity Relationship Diagram – `docs/ER_Diagram.png`
- Use Case Diagram – `docs/Usecase_Diagram.png`

## 🌱 Project Vision

ReLoop Market aims to make reusable materials more accessible by connecting people and organizations that have reusable resources with those who need them.

**Together, we can reduce waste, extend material lifecycles, and build a more sustainable future.**

## 📌 Project Status

Under Development.

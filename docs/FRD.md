# **Functional Requirements Document (FRD)**

### **Project: Catering Management SaaS Platform**

### **Tech Stack:**

* Backend: Laravel (API \+ Business Logic)  
* Frontend: React \+ Inertia.js \+ Tailwind CSS  
* Database: MySQL  
* Hosting: Cloudways

---

# **1\. User Authentication & Roles**

## **1.1 Functional Requirements**

* Users must be able to:  
  * Register (optional, admin-controlled)  
  * Login using email/password  
  * Logout securely  
  * Reset password via email  
  * Verify email address

## **1.2 Role-Based Access Control (RBAC)**

System must support:

* Super Admin (SaaS owner)  
* Organisation Admin  
* Manager  
* Staff/User

### **Permissions:**

* Role-based module access  
* Action-level permissions:  
  * View  
  * Create  
  * Edit  
  * Delete  
  * Approve

## **1.3 User Management**

* Admin can:  
  * Create users  
  * Assign roles  
  * Assign users to:  
    * Organisation  
    * Sector  
    * Unit  
* User profile management:  
  * Name, email, phone  
  * Role  
  * Status (Active/Inactive)

---

# **2\. 🏢 Organisation Setup**

## **2.1 Organisation Management**

* Create organisation  
* Configure:  
  * Business name  
  * Address  
  * Currency  
  * Timezone

## **2.2 Sector Management**

* Create sectors (e.g., Schools, Hospitals)  
* Assign units to sectors

## **2.3 Unit Management**

* Units \= operational locations (kitchens/sites)  
* Fields:  
  * Name  
  * Address  
  * Sector association  
  * Manager assignment

## **2.4 Contracts**

* Define contracts per unit or sector  
* Attributes:  
  * Budget limits  
  * Duration  
  * Supplier restrictions

---

# **3\. Product & Inventory Management**

## **3.1 Product Catalogue**

* Create products with:  
  * Name  
  * SKU  
  * Category  
  * Supplier  
  * Price  
  * Unit of measure

## **3.2 Inventory Management**

* Track stock per unit  
* Maintain:  
  * Opening stock  
  * Incoming stock  
  * Consumption

## **3.3 Stock Tracking**

* Real-time stock levels  
* Low stock alerts  
* Stock movement logs

## **3.4 Stock Take**

* Manual stock count entry  
* Variance calculation:  
  * System vs Actual  
* Adjustment records

---

# **4\. Order Management**

## **4.1 Order Creation**

* Users can:  
  * Create orders manually  
  * Use templates  
  * Select supplier  
  * Add products with quantities

## **4.2 Order Templates**

* Predefined order sets  
* Weekly recurring templates

## **4.3 Weekly Orders**

* Calendar-based ordering  
* Scheduled ordering system

## **4.4 Order Workflow**

Statuses:

* Draft  
* Submitted  
* Approved  
* Rejected  
* Disputed  
* Completed

## **4.5 Approval Flow**

* Multi-level approval:  
  * Manager → Admin  
* Rules:  
  * Based on order value  
  * Based on unit/sector

## **4.6 Order Tracking**

* Real-time status updates  
* Order timeline/history

---

# **5\. Invoice & Order History**

## **5.1 Invoice Management**

* Upload or generate invoices  
* Fields:  
  * Invoice number  
  * Supplier  
  * Date  
  * Amount

## **5.2 Invoice Linking**

* Link invoices to orders  
* Validate:  
  * Price differences  
  * Quantity mismatches

## **5.3 Order History**

* Filter by:  
  * Date range  
  * Unit  
  * Supplier  
* View past orders and statuses

---

# **6\. Recipe Management**

## **6.1 Recipe Creation**

* Fields:  
  * Recipe name  
  * Category  
  * Preparation steps

## **6.2 Ingredient Management**

* Add ingredients (linked to products)  
* Define quantities

## **6.3 Allergen Tagging**

* Tag allergens (e.g., nuts, dairy)  
* Compliance tracking

## **6.4 Nutritional Info**

* Calories  
* Protein, carbs, fats

## **6.5 Recipe Categorisation**

* Tags:  
  * Meal type  
  * Cuisine  
  * Dietary labels

---

# **7\. Budget Management**

## **7.1 Budget Allocation**

* Allocate budgets:  
  * Per sector  
  * Per unit  
* Time-based:  
  * Monthly / Quarterly

## **7.2 Spend Tracking**

* Track actual vs allocated  
* Deduct based on:  
  * Orders  
  * Invoices

## **7.3 Budget Alerts**

* Notify when:  
  * Threshold exceeded  
  * Budget nearing limit

## **7.4 Budget Reports**

* Summary:  
  * Allocated  
  * Spent  
  * Remaining

---

# **8\. Reporting**

## **8.1 Operational Reports**

* Unit performance  
* Order frequency

## **8.2 Order Reports**

* Total orders  
* Status breakdown  
* Supplier-wise analysis

## **8.3 Inventory Reports**

* Stock levels  
* Stock movement  
* Waste tracking

## **8.4 Budget Reports**

* Spend vs budget  
* Forecast trends

---

# **9\. Notifications System**

* Email notifications:  
  * Order approvals  
  * Budget alerts  
  * Stock alerts  
* In-app notifications

---

# **10\. Security Requirements**

* Password hashing (bcrypt)  
* Role-based middleware protection  
* Audit logs:  
  * User actions  
  * Order changes

---

# **11\. Non-Functional Requirements**

## **Performance**

* Must support:  
  * 1000+ concurrent users  
  * Real-time updates

## **Scalability**

* Modular architecture  
* API-first design

## **Availability**

* 99.9% uptime target

## **Backup**

* Daily DB backups

---

# **12\. Suggested Database Modules**

High-level tables:

* users  
* roles  
* permissions  
* organisations  
* sectors  
* units  
* products  
* inventory  
* orders  
* order\_items  
* invoices  
* recipes  
* ingredients  
* budgets  
* reports


# Bike Shop Inventory System (MERN Stack)

A small business web application for a bike shop. Staff can manage products (bikes, helmets, accessories, parts) and the categories they belong to, with full CRUD, search, category filtering, and low-stock indicators.

**Stack:** MongoDB, Express, React (Vite), Node.js. Editor: Visual Studio Code.

## 1. Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally (default port 27017), or a MongoDB Atlas connection string
- Visual Studio Code

## 2. Setup
```bash
# from the project root
npm run setup          # installs root, server and client packages
npm run seed           # optional: loads sample categories and products
npm run dev            # starts API (port 5000) and web app (port 5173)
```
Open http://localhost:5173

To use MongoDB Atlas, edit `server/.env` and replace `MONGO_URI`.

## 3. Project structure
```
bikeshop/
  server/
    server.js            Express app and MongoDB connection
    seed.js              Sample data
    models/              Mongoose schemas (Category, Product)
    routes/              REST API routes
  client/
    src/App.jsx          Inventory table, search, filters
    src/ProductForm.jsx  Add / edit product dialog
    src/CategoryManager.jsx  Category CRUD
    src/api.js           Fetch wrapper
    src/styles.css
```

## 4. Database design
Database name: `bikeshop`

| Collection | Field | Type | Rules |
|---|---|---|---|
| categories | name | String | required, unique, max 40 |
| products | name | String | required, max 80 |
| products | brand | String | optional |
| products | category | ObjectId (ref categories) | required |
| products | price | Number | required, 0 or more |
| products | stock | Number | required, whole number, 0 or more |
| products | description | String | optional |

Relationship: one category has many products (`products.category` references `categories._id`). A category cannot be deleted while products still use it.

## 5. REST API
| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/products?q=&category= | List / search / filter products |
| GET | /api/products/:id | Get one product |
| POST | /api/products | Create product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/categories | List categories |
| POST | /api/categories | Create category |
| PUT | /api/categories/:id | Rename category |
| DELETE | /api/categories/:id | Delete category (blocked if in use) |

## 6. Testing checklist
Record Pass/Fail and take a screenshot of each.

| # | Test | Expected |
|---|---|---|
| 1 | Add a category "Tires" | Appears in the list and in the product category dropdown |
| 2 | Add a category with a duplicate name | Error: name already exists |
| 3 | Add a product with all fields valid | Row appears in the inventory table |
| 4 | Add a product with an empty name | Error message shown, nothing saved |
| 5 | Add a product with negative price or stock | Error message shown |
| 6 | Edit a product's price and stock | Table shows new values |
| 7 | Set stock to 3 or less / 0 | Tag changes to Low stock / Out of stock |
| 8 | Search by name or brand | Only matching rows shown |
| 9 | Filter by category | Only products in that category shown |
| 10 | Delete a product | Confirmation prompt, then row removed |
| 11 | Delete a category that has products | Error: cannot delete |
| 12 | Delete an empty category | Category removed |
| 13 | Stop the API and refresh | Clear "cannot reach the server" message |
| 14 | Resize browser to phone width | Layout stays usable, table scrolls sideways |

## 7. Screenshot guide for the activity template
Take full-desktop screenshots (VS Code, terminal, and browser visible) showing:
1. VS Code with the project folder open
2. Terminal showing `MongoDB connected` and `API running`
3. Inventory page with seeded data
4. Add product dialog, then the new row (Create)
5. Inventory list (Read) and search/filter results
6. Edit dialog, then the updated row (Update)
7. Delete confirmation, then the row gone (Delete)
8. Categories page
9. MongoDB Compass showing the `bikeshop` database, `categories` and `products` collections
10. Validation error messages (testing and debugging)

# ShopLedger

ShopLedger is a browser-based point-of-sale and bookkeeping app for a small retail or wholesale shop. It provides order entry, inventory tracking, GST invoice views, customer credit (khata) accounts, settlements, and sales and tax summaries.

## Requirements

- Node.js with npm

## Run locally

From the project folder, install dependencies and start the server:

```sh
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). To use a different port, set the `PORT` environment variable before starting the app (for example, `PORT=3001 npm start` in macOS/Linux or `$env:PORT=3001; npm start` in PowerShell).

The app reads and writes its local records in `data/db.json`. Back up that file before replacing or moving the project, and avoid editing it while the server is running. The shop name, tax defaults, coupon rules, and port are configured in `config.js`.

## Shop workflows

### Create a bill

1. In **New Order (POS)**, search the catalog by product name, SKU, or HSN, or filter by category.
2. Set the quantity for each item. The catalog shows sellable stock, which accounts for units reserved from sale.
3. Optionally choose a registered customer or enter a walk-in name, select a payment mode, choose an order status, and enter a promo code.
4. Review the subtotal, discount, GST, and total, then choose **Place Order**.
5. Open the GST invoice from the confirmation message or from the order register.

The app applies GST using the product HSN mapping in `config.js`, with a configured fallback rate. Promo codes are validated against their minimum order and discount limits.

### Find or cancel an order

Open **Order History** to search orders and filter by status or date range. Use the invoice link to open a printable invoice. An order can be cancelled from this view; cancelled orders are marked in the register and their items are returned to stock. A cancelled order cannot be cancelled again.

### Manage customer credit

In **Customer Khata (Credit)**, review account balances and recent settlements. To bill to khata, select a registered customer and choose the khata payment mode when placing an order. To record a payment, select the customer, enter a positive amount, choose the payment mode, and optionally add a note before recording the settlement. Khata orders are subject to the customer's configured credit limit.

### Review stock and GST

Open **Inventory & GST Audit** to see physical stock, reserved stock, sellable quantity, reorder health, and invoice-to-ledger reconciliation. The dashboard at the top summarizes revenue, order counts, khata receivables, stock levels, and reconciliation status.

## Data and configuration

- Products, customers, orders, settlements, and audit history are stored in `data/db.json`.
- Shop identity, port default, HSN tax slabs, reorder default, and coupon definitions are in `config.js`.
- The active coupon list is shown in the POS. Coupon rules are defined in `config.js` and implemented in `lib/coupons.js`.
- The app includes a protected JSON export endpoint at `/api/admin/export`, which requires the admin key configured in `config.js` as the `key` query parameter. Treat that key and exported customer data as sensitive; do not expose the endpoint publicly without adding appropriate access controls.

## Development checks

Run the existing tests with:

```sh
node --test
```

`npm test` is currently a placeholder and exits with an error; use `node --test` to run the test files.

## Current scope

The browser app supports billing and operational views for the records already present in the local database. It does not provide a user interface for creating or editing the product catalog or customer accounts, nor does the repository include authentication or role-based access for the shop desk.

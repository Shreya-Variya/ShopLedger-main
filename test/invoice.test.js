var test = require('node:test');
var assert = require('node:assert');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function fixture(id, items, coupon) {
  return { id: id, items: items, coupon: coupon || '' };
}

function compare(order) {
  var invoiceFigures = invoice.computeInvoiceFigures(order);
  var checkoutFigures = pricing.computeTotals(order.items, order.coupon);
  return { invoice: invoiceFigures, checkout: checkoutFigures };
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% invoice uses line GST but preserves full tax', function () {
  var result = compare(fixture(1001, [
    { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
  ]));
  assert.deepStrictEqual(result.invoice, {
    subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, lineTax: 10 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 200, gstPercent: 12, line: 200, lineTax: 24 }
    ]
  });
  assert.strictEqual(result.checkout.total, 434);
});

test('#1002 SAVE10 invoice matches checkout discount and post-discount GST', function () {
  var result = compare(fixture(1002, [
    { name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 400, qty: 1, hsn: '0405', gstRate: 12 }
  ], 'SAVE10'));
  assert.deepStrictEqual(result.invoice, {
    subtotal: 1000, discount: 100, tax: 70.2, cgst: 35.1, sgst: 35.1, total: 970.2,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 600, gstPercent: 5, line: 600, lineTax: 27 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 400, gstPercent: 12, line: 400, lineTax: 43.2 }
    ]
  });
  assert.strictEqual(result.checkout.total, 970.2);
});

test('#1004 SAVE10 invoice applies the ₹150 cap before line GST', function () {
  var result = compare(fixture(1004, [
    { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
  ], 'SAVE10'));
  assert.deepStrictEqual(result.invoice, {
    subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1000, gstPercent: 5, line: 1000, lineTax: 46.65 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 1240, gstPercent: 12, line: 1240, lineTax: 138.84 }
    ]
  });
  assert.strictEqual(result.checkout.discount, 150);
  assert.strictEqual(result.checkout.total, 2275.49);
});

test('CURRENT BEHAVIOUR: #1008 all 18% invoice matches checkout when no coupon is applied', function () {
  var result = compare(fixture(1008, [
    { name: 'Tea', price: 100, qty: 2, hsn: '0902', gstRate: 18 },
    { name: 'Coffee', price: 150, qty: 1, hsn: '0901', gstRate: 18 }
  ]));
  assert.deepStrictEqual(result.invoice, {
    subtotal: 350, discount: 0, tax: 63, cgst: 31.5, sgst: 31.5, total: 413,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 2, price: 100, gstPercent: 18, line: 200, lineTax: 36 },
      { name: 'Coffee', sku: '-', hsn: '0901', qty: 1, price: 150, gstPercent: 18, line: 150, lineTax: 27 }
    ]
  });
  assert.strictEqual(result.checkout.total, 413);
});

test('Invoice matches checkout totals and per-line GST after capped coupon discount', function () {
  var result = compare(fixture(1004, [
    { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
  ], 'SAVE10'));
  assert.deepStrictEqual({
    subtotal: result.invoice.subtotal,
    discount: result.invoice.discount,
    tax: result.invoice.tax,
    cgst: result.invoice.cgst,
    sgst: result.invoice.sgst,
    total: result.invoice.total
  }, {
    subtotal: result.checkout.subtotal,
    discount: result.checkout.discount,
    tax: result.checkout.tax,
    cgst: result.checkout.cgst,
    sgst: result.checkout.sgst,
    total: result.checkout.total
  });
  assert.deepStrictEqual(result.invoice.rows.map(function (row) {
    return { gstPercent: row.gstPercent, lineTax: row.lineTax };
  }), result.checkout.lines.map(function (line) {
    return { gstPercent: line.gstPercent, lineTax: line.tax };
  }));
});

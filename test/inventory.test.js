'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: inventory.check allows buying the last sellable unit', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check rejects quantity above sellable stock', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Tea has 1 sellable available'
  });
});

test('CURRENT BEHAVIOUR: inventory.check accepts quantity zero', function () {
  var products = [{ id: 1, name: 'Tea', stock: 1, reserved: 0 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: inventory.check counts reserved stock against sellable quantity', function () {
  var products = [{ id: 1, name: 'Tea', stock: 4, reserved: 3 }];
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 2 }]), {
    ok: false,
    msg: 'Tea has 1 sellable available'
  });
});

test('CURRENT BEHAVIOUR: cancelling a pending order restores reserved inventory', function () {
  var db = {
    products: [{ id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 5, stock: 5, reserved: 0 }],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      total: 10,
      items: [{ id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 5, qty: 2 }]
    }]
  };
  var product = db.products[0];
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, db.orders[0].items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var result = orders.cancel(db, 1001, 'Customer cancelled');
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(before, { stock: 5, reserved: 0 });
  assert.deepEqual(afterReserve, { stock: 3, reserved: 0 });
  assert.deepEqual(afterCancel, { stock: 5, reserved: 0 });
  assert.equal(result.ok, true);
  assert.equal(db.orders[0].status, 'cancelled');
});

test('CURRENT BEHAVIOUR: cancelling the same order twice does not restore inventory twice', function () {
  var db = {
    products: [{ id: 1, stock: 3, reserved: 0 }],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      total: 5,
      items: [{ id: 1, sku: 'TEA-1', name: 'Tea', hsn: '0902', price: 5, qty: 1 }]
    }]
  };

  inventory.reserve(db.products, db.orders[0].items);
  assert.equal(orders.cancel(db, 1001).ok, true);
  assert.equal(orders.cancel(db, 1001).ok, false);
  assert.equal(db.products[0].stock, 3);
});

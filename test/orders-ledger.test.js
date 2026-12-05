'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    nextSettlementId: 501,
    settlements: [],
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('CURRENT BEHAVIOUR: orders.list returns real-date newest-first order', function () {
  var result = orders.list(orderDb());
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: orders.list applies inclusive YYYY-MM-DD from filter', function () {
  var result = orders.list(orderDb(), { from: '2022-01-30' });
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
});

test('CURRENT BEHAVIOUR: orders.list applies inclusive YYYY-MM-DD to filter', function () {
  var result = orders.list(orderDb(), { to: '2022-01-30' });
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '30/01/2022', '28/12/2021'
  ]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey preserves stored dates and converts date-picker dates', function () {
  assert.equal(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: recordSettlement subtracts numeric amount from Meera balance', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash', 'Counter payment');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: recordSettlement treats a JSON string amount as a number', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'upi', 'JSON request amount');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

function assertSettlementRejectedWithoutMutation(amount) {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, amount);

  assert.equal(result.ok, false);
  assert.equal(db.customers[0].totalSettled, 1200);
  assert.equal(db.customers[0].balance, 1232.01);
  assert.equal(db.settlements.length, 0);
  assert.equal(db.nextSettlementId, 501);
}

test('CURRENT BEHAVIOUR: recordSettlement rejects zero without mutation', function () {
  assertSettlementRejectedWithoutMutation(0);
});

test('CURRENT BEHAVIOUR: recordSettlement rejects a negative amount without mutation', function () {
  assertSettlementRejectedWithoutMutation(-1);
});

test('CURRENT BEHAVIOUR: recordSettlement rejects a non-numeric amount without mutation', function () {
  assertSettlementRejectedWithoutMutation('not-a-number');
});

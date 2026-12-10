import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertFromUsd,
  convertToUsd,
  detectCurrencyFromCountry,
  formatCurrency,
} from './currency';

test('convertFromUsd and convertToUsd round-trip accurately without mutating USD base', () => {
  const mad = convertFromUsd(10, 'MAD');
  assert.equal(mad, 99.5);
  const backToUsd = convertToUsd(99.5, 'MAD');
  assert.equal(backToUsd, 10);
});

test('formatCurrency displays proper symbol and code for USD and MAD', () => {
  assert.equal(formatCurrency(25, 'USD'), '$25.00');
  assert.equal(formatCurrency(10, 'MAD'), '99.50 MAD');
  assert.equal(formatCurrency(10, 'SAR'), '37.50 SAR');
});

test('detectCurrencyFromCountry identifies Morocco, UAE, Saudi, Egypt, Eurozone', () => {
  assert.equal(detectCurrencyFromCountry('MA', null, null), 'MAD');
  assert.equal(detectCurrencyFromCountry(null, 'Africa/Casablanca', null), 'MAD');
  assert.equal(detectCurrencyFromCountry(null, 'Africa/Cairo', null), 'EGP');
  assert.equal(detectCurrencyFromCountry('AE', null, null), 'AED');
  assert.equal(detectCurrencyFromCountry('SA', null, null), 'SAR');
  assert.equal(detectCurrencyFromCountry('FR', null, null), 'EUR');
  assert.equal(detectCurrencyFromCountry(null, null, 'ar-MA'), 'MAD');
});

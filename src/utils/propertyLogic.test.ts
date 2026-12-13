import test from 'node:test';
import assert from 'node:assert/strict';
import { clientConfig } from '../config/clientConfig';
import {
  buildWhatsAppUrl,
  filterFlats,
  formatCurrency,
  getAvailabilitySummary,
  getNextRoomIndex,
  validateEnquiryForm,
} from './propertyLogic';

test('getAvailabilitySummary counts total, available, sold, and BHK splits accurately', () => {
  const summary = getAvailabilitySummary(clientConfig.building.flats);
  assert.equal(summary.total, 32);
  assert.equal(summary.available + summary.sold, 32);
  assert.equal(summary.available2BHK + summary.available3BHK, summary.available);
  assert.ok(summary.available > 0, 'Expected at least one available flat');
  assert.ok(summary.sold > 0, 'Expected at least one sold flat');
});

test('filterFlats filters correctly by availability and configuration', () => {
  const flats = clientConfig.building.flats;
  const availableOnly = filterFlats(flats, 'available');
  assert.ok(availableOnly.every((f) => f.status === 'available'));

  const only2BHK = filterFlats(flats, '2BHK');
  assert.equal(only2BHK.length, 16);
  assert.ok(only2BHK.every((f) => f.type === '2BHK'));

  const only3BHK = filterFlats(flats, '3BHK');
  assert.equal(only3BHK.length, 16);
  assert.ok(only3BHK.every((f) => f.type === '3BHK'));
});

test('formatCurrency formats numbers cleanly with symbol and separators', () => {
  assert.equal(formatCurrency(785000, '$', 'en-US'), '$785,000');
  assert.equal(formatCurrency(1250000, '£', 'en-GB'), '£1,250,000');
});

test('buildWhatsAppUrl sanitizes phone number and encodes flat details', () => {
  const sampleFlat = clientConfig.building.flats[0];
  const url = buildWhatsAppUrl('+1 (555) 019-2834', 'Skyline Residences', sampleFlat, '$', 'en-US');
  assert.ok(url.startsWith('https://wa.me/15550192834?text='));
  assert.ok(url.includes(encodeURIComponent(sampleFlat.flatNumber)));
  assert.ok(url.includes(encodeURIComponent(sampleFlat.type)));
});

test('getNextRoomIndex wraps around cleanly in both directions', () => {
  assert.equal(getNextRoomIndex(0, 4, 'next'), 1);
  assert.equal(getNextRoomIndex(3, 4, 'next'), 0);
  assert.equal(getNextRoomIndex(0, 4, 'prev'), 3);
  assert.equal(getNextRoomIndex(2, 4, 'prev'), 1);
});

test('validateEnquiryForm catches missing/invalid fields and accepts valid entries', () => {
  const emptyResult = validateEnquiryForm({
    fullName: '',
    email: 'not-an-email',
    phone: '123',
    preferredType: '2BHK',
    message: '',
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.fullName);
  assert.ok(emptyResult.errors.email);
  assert.ok(emptyResult.errors.phone);

  const validResult = validateEnquiryForm({
    fullName: 'Elena Vance',
    email: 'elena.vance@example.com',
    phone: '+1 555 234 9876',
    preferredType: '3BHK',
    message: 'Interested in Floor 8 corner units.',
  });
  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
});

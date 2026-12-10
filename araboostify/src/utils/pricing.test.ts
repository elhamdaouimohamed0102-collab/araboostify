import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PLATFORM_CATALOG,
  calculateOrderProgressPct,
  calculateOrderTotalUsd,
  calculateReferralCommissionUsd,
  filterOrdersByQuery,
  filterTicketsByQuery,
  filterUsersByQuery,
  formatOrderTargetHref,
  getPlatformName,
  translateCategory,
  translateEstimatedTime,
  translateNetworkOrBank,
  translateTicketCategory,
  validateOrderInput,
} from './pricing';

test('PLATFORM_CATALOG contains all 13 required platforms', () => {
  assert.equal(PLATFORM_CATALOG.length, 13);
  const ids = PLATFORM_CATALOG.map((p) => p.id);
  for (const required of [
    'instagram',
    'tiktok',
    'youtube',
    'facebook',
    'telegram',
    'snapchat',
    'twitter',
    'spotify',
    'discord',
    'pinterest',
    'reddit',
    'netflix',
    'other',
  ]) {
    assert.ok(ids.includes(required as typeof ids[number]), `Missing platform ${required}`);
  }
});

test('calculateOrderTotalUsd computes exact price per 1000', () => {
  assert.equal(calculateOrderTotalUsd(1000, 1.5), 1.5);
  assert.equal(calculateOrderTotalUsd(2500, 2.4), 6);
  assert.equal(calculateOrderTotalUsd(100, 0.85), 0.085);
});

test('validateOrderInput enforces min/max quantity and safe links', () => {
  assert.equal(validateOrderInput(50, 100, 10000, 'https://instagram.com/user').valid, false);
  assert.equal(validateOrderInput(20000, 100, 10000, 'https://instagram.com/user').valid, false);
  assert.equal(validateOrderInput(500, 100, 10000, 'javascript:alert(1)').valid, false);
  assert.equal(validateOrderInput(500, 100, 10000, 'https://instagram.com/user').valid, true);
});

test('calculateReferralCommissionUsd enforces $10 minimum and 20% rate', () => {
  assert.deepEqual(calculateReferralCommissionUsd(9.99, 20, 10, true), {
    eligible: false,
    commissionUsd: 0,
  });
  assert.deepEqual(calculateReferralCommissionUsd(10, 20, 10, true), {
    eligible: true,
    commissionUsd: 2,
  });
  assert.deepEqual(calculateReferralCommissionUsd(50, 20, 10, true), {
    eligible: true,
    commissionUsd: 10,
  });
  assert.deepEqual(calculateReferralCommissionUsd(50, 20, 10, false), {
    eligible: false,
    commissionUsd: 0,
  });
});

test('translation helpers convert categories, networks, tickets, and delivery times to ar and fr', () => {
  assert.equal(getPlatformName('netflix', 'ar'), 'نتفليكس واشتراكات رقمية');
  assert.equal(getPlatformName('netflix', 'fr'), 'Netflix & Abonnements');
  assert.equal(translateCategory('Followers', 'ar'), 'متابعون');
  assert.equal(translateCategory('Followers', 'fr'), 'Abonnés');
  assert.equal(translateNetworkOrBank('Cash Plus Morocco', 'ar'), 'كاش بلوس المغرب');
  assert.equal(translateNetworkOrBank('Moroccan Bank RIB', 'fr'), 'RIB bancaire marocain');
  assert.equal(translateTicketCategory('Order Issue', 'ar'), 'مشكلة في طلب');
  assert.equal(translateEstimatedTime('1-6 hours', 'ar'), '1-6 ساعات');
  assert.equal(translateEstimatedTime('10-30 mins', 'fr'), '10-30 min');
});

test('order tracking search, link sanitization, and progress helpers work accurately', () => {
  const sample = [
    {
      order_number: 'ARB-1001',
      tracking_number: 'TRK-9901',
      external_order_id: '55412',
      link: 'https://instagram.com/araboostify_client',
      service_name: 'Instagram Real Followers',
      username: 'yassine',
      email: 'yassine@example.com',
      status: 'in_progress',
    },
    {
      order_number: 'ARB-1002',
      tracking_number: 'TRK-9902',
      external_order_id: null,
      link: '@tiktok_creator',
      service_name: 'TikTok Active Followers',
      username: 'salma',
      email: 'salma@example.com',
      status: 'completed',
    },
  ];

  assert.equal(filterOrdersByQuery(sample, 'TRK-9901').length, 1);
  assert.equal(filterOrdersByQuery(sample, '@tiktok_creator')[0].order_number, 'ARB-1002');
  assert.equal(filterOrdersByQuery(sample, 'araboostify_client')[0].order_number, 'ARB-1001');
  assert.equal(filterOrdersByQuery(sample, '55412')[0].order_number, 'ARB-1001');
  assert.equal(filterOrdersByQuery(sample, '', 'completed').length, 1);

  assert.equal(formatOrderTargetHref('https://instagram.com/test'), 'https://instagram.com/test');
  assert.equal(formatOrderTargetHref('instagram.com/test'), 'https://instagram.com/test');
  assert.equal(formatOrderTargetHref('@my_username'), null);
  assert.equal(formatOrderTargetHref('javascript:alert(1)'), null);

  assert.equal(calculateOrderProgressPct(1000, 250, 'in_progress'), 75);
  assert.equal(calculateOrderProgressPct(1000, 1000, 'completed'), 100);
  assert.equal(calculateOrderProgressPct(1000, 500, 'cancelled'), 0);
});

test('filterUsersByQuery filters by username, @username, email, referral code, ID, and status', () => {
  const sampleUsers = [
    {
      id: 1,
      username: 'Yassin_El',
      email: 'yassin@example.com',
      role: 'user',
      status: 'active',
      referral_code: 'YASSIN20',
    },
    {
      id: 2,
      username: 'salma_smm',
      email: 'salma@example.com',
      role: 'user',
      status: 'suspended',
      referral_code: 'SALMA99',
    },
  ];

  assert.equal(filterUsersByQuery(sampleUsers, 'Yassin_El').length, 1);
  assert.equal(filterUsersByQuery(sampleUsers, '@yassin_el')[0].id, 1);
  assert.equal(filterUsersByQuery(sampleUsers, 'salma@example.com')[0].id, 2);
  assert.equal(filterUsersByQuery(sampleUsers, 'YASSIN20')[0].id, 1);
  assert.equal(filterUsersByQuery(sampleUsers, '#2')[0].username, 'salma_smm');
  assert.equal(filterUsersByQuery(sampleUsers, '', 'suspended').length, 1);
});

test('filterTicketsByQuery filters by ticket code, @username, subject, deposit ref, message, localized category, and status', () => {
  const sampleTickets = [
    {
      ticket_number: 'TKT-7011A',
      username: 'Yassin_El',
      email: 'yassin@example.com',
      category: 'Order Issue',
      subject: 'Delay on ARB-77387BD',
      status: 'open',
      deposit_code: null,
      last_message: 'Please track TRK-77387BD',
    },
    {
      ticket_number: 'TKT-8022B',
      username: 'karim_pro',
      email: 'karim@example.com',
      category: 'Payment & Deposit',
      subject: 'Cash Plus receipt sent',
      status: 'closed',
      deposit_code: 'DEP-99110',
      last_message: 'Confirmed balance credit',
    },
  ];

  assert.equal(filterTicketsByQuery(sampleTickets, 'TKT-7011A').length, 1);
  assert.equal(filterTicketsByQuery(sampleTickets, '@karim_pro')[0].ticket_number, 'TKT-8022B');
  assert.equal(filterTicketsByQuery(sampleTickets, 'TRK-77387BD')[0].ticket_number, 'TKT-7011A');
  assert.equal(filterTicketsByQuery(sampleTickets, 'DEP-99110')[0].ticket_number, 'TKT-8022B');
  assert.equal(filterTicketsByQuery(sampleTickets, 'مشكلة في طلب')[0].ticket_number, 'TKT-7011A');
  assert.equal(filterTicketsByQuery(sampleTickets, '', 'open').length, 1);
});

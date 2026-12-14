import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkLink, findLinks, registrableDomain, impersonatedBrand, unLookalike } from '../js/url.js';

const ids = (raw) => checkLink(raw).flags.map((f) => f.id);

test('registrable domain', () => {
  assert.equal(registrableDomain('www.paypal.com'), 'paypal.com');
  assert.equal(registrableDomain('paypal.com.secure-login.top'), 'secure-login.top');
  assert.equal(registrableDomain('shop.example.co.uk'), 'example.co.uk');
});

test('real company links are trusted', () => {
  assert.deepEqual(ids('https://www.amazon.com/orders'), []);
  assert.equal(checkLink('https://www.amazon.com/orders').official, 'amazon');
  assert.deepEqual(ids('usps.com/track'), []);
});

test('look-alike domains are caught', () => {
  assert.equal(impersonatedBrand('netf1ix-billing.com'), 'netflix');
  assert.equal(impersonatedBrand('arnazon.com'), 'amazon');
  assert.equal(impersonatedBrand('paypal.com.secure-login.top'), 'paypal');
  assert.equal(impersonatedBrand('amazom.com'), 'amazon');
  assert.equal(impersonatedBrand('www.nytimes.com'), null);
  assert.equal(unLookalike('g00gle'), 'google');
});

test('tricky links get the right warnings', () => {
  assert.ok(ids('http://192.168.44.10/chase/verify').includes('ip'));
  assert.ok(ids('bit.ly/3xYz').includes('shortener'));
  assert.ok(ids('robux-rewards.xyz/claim').includes('tld'));
  assert.ok(ids('https://www.paypal.com@evil.example/login').includes('at'));
  assert.ok(ids('xn--pple-43d.com').includes('punycode'));
});

test('findLinks finds bare and full links but not emails or "e.g."', () => {
  const found = findLinks('Go to usps-help.top/x or https://bit.ly/abc, e.g. now. Email me at kid@school.org').map((l) => l.raw);
  assert.deepEqual(found, ['usps-help.top/x', 'https://bit.ly/abc']);
});

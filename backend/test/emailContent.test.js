import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanEmailHtml, htmlToText } from '../src/utils/emailContent.js';

test('sanitizes unsafe markup while keeping supported email formatting', () => {
  const cleaned = cleanEmailHtml('<p>Hello <strong>team</strong><script>alert(1)</script><a href="javascript:alert(2)">link</a></p>');
  assert.match(cleaned, /<strong>team<\/strong>/);
  assert.doesNotMatch(cleaned, /script|javascript:/i);
});

test('converts formatted email content to readable plain text', () => {
  assert.equal(htmlToText('<p>Hello <strong>world</strong></p><p>See you</p>'), 'Hello world\n\nSee you');
});

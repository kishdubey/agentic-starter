import { test } from 'node:test';
import assert from 'node:assert/strict';
import { approved, requiresReview } from '../scripts/review-skills.mjs';

test('upgrades require review while group removal and ordinary changes do not', () => {
  for (const path of ['.agents/skills/a/file', '.claude/skills/link', 'third_party/ui/LICENSE',
    'scripts/skill-manifest.json', 'scripts/reach.mjs']) {
    assert.equal(requiresReview([{ status: 'M', path }]), true);
    assert.equal(requiresReview([{ status: 'D', path }]), false);
  }
  assert.equal(requiresReview([{ status: 'M', path: 'README.md' }]), false);
});

test('review must be independent, current and still valid', () => {
  const review = { author_association: 'COLLABORATOR', state: 'APPROVED',
    user: {login:'alice'}, commit_id: 'head' };
  assert.equal(approved([review], 'head', 'bob'), true);
  assert.equal(approved([review], 'head', 'alice'), false);
  assert.equal(approved([review], 'old', 'bob'), false);
  assert.equal(approved([{...review, author_association:'NONE'}], 'head', 'bob'), false);
  for (const state of ['DISMISSED','CHANGES_REQUESTED']) {
    assert.equal(approved([review, {...review, state}], 'head', 'bob'), false);
  }
});

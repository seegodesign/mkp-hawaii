import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sectionElementId } from '../src/lib/section-ids.ts';

test('reordering different sections preserves published fragment URLs', () => {
  const sections = [
    { __typename: 'PageWeekendSectionsEvent' },
    { __typename: 'PageWeekendSectionsInvitation' },
  ];
  assert.equal(sectionElementId(sections, 0, 'upcoming'), 'upcoming');
  assert.equal(sectionElementId(sections.toReversed(), 1, 'upcoming'), 'upcoming');
});

test('additional instances have unique headings and question IDs', () => {
  const questions = { __typename: 'PageFaqSectionsQuestions' };
  const sections = [questions, null, { __typename: 'PageFaqSectionsContact' }, questions, questions];
  assert.deepEqual(
    [0, 3, 4].map((index) => sectionElementId(sections, index, 'faq-questions')),
    ['faq-questions', 'faq-questions-2', 'faq-questions-3'],
  );
  assert.equal(sectionElementId(sections, 3, 'faq-question-11'), 'faq-question-11-2');
});

test('removing an earlier instance leaves the published anchor on the remaining one', () => {
  const remaining = [{ __typename: 'PageCirclesSectionsCoordinators' }];
  assert.equal(sectionElementId(remaining, 0, 'island-coordinators'), 'island-coordinators');
});

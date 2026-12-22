import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function requiresReview(files) {
  return files.some(({ status, path }) => status !== 'D' && (
    path.startsWith('third_party/') ||
    path.startsWith('.agents/skills/') ||
    path.startsWith('.claude/skills/') ||
    path === 'scripts/reach.mjs' ||
    (path === 'scripts/skill-manifest.json' && status !== 'A')
  ));
}

export function approved(reviews, head, author) {
  const decisions = new Map();
  for (const review of reviews) {
    if (!review.user || review.user.login === author ||
        !['OWNER', 'MEMBER', 'COLLABORATOR'].includes(review.author_association)) continue;
    if (['APPROVED', 'CHANGES_REQUESTED', 'DISMISSED'].includes(review.state)) {
      decisions.set(review.user.login, review.state === 'APPROVED' && review.commit_id === head);
    }
  }
  return [...decisions.values()].some(Boolean);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { pull_request: pr } = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const diff = execFileSync('git', ['diff', '--no-renames', '--name-status', '-z',
    pr.base.sha + '...' + pr.head.sha], { encoding: 'utf8' }).split('\0');
  const files = [];
  for (let i = 0; i + 1 < diff.length; i += 2) files.push({status: diff[i], path: diff[i+1]});
  if (requiresReview(files)) {
    const pages = execFileSync('gh', ['api', '--paginate', '--slurp',
      'repos/' + process.env.GITHUB_REPOSITORY + '/pulls/' + pr.number + '/reviews'],
      { encoding: 'utf8' });
    if (!approved(JSON.parse(pages).flat(), pr.head.sha, pr.user.login)) {
      console.error('Skill changes require a collaborator approval on the latest PR commit.');
      process.exitCode = 1;
    }
  }
}

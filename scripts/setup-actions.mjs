import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const templateId = 1506412702; // kishdubey/agentic-starter on github.com

export function repository(origin) {
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:|ssh:\/\/git@github\.com\/)([\w-]+\/[\w.-]+?)\/?$/i.exec(origin);
  const name = match?.[1].replace(/\.git$/i, '');
  if (!name || /\/\.*$/.test(name)) throw new Error('Expected a GitHub.com origin without embedded credentials.');
  return name;
}

export function initialize(origin, api) {
  const name = repository(origin);
  const repo = api('repos/' + name);
  if (repo.full_name?.toLowerCase() !== name.toLowerCase() || !Number.isSafeInteger(repo.id) ||
      repo.template_repository?.id !== templateId || repo.fork || repo.archived || repo.private !== true) {
    return 'Skipped. Only private GitHub.com projects generated from this template are eligible.';
  }
  if (!repo.permissions?.admin) throw new Error('Ask a repository admin to run setup.');
  const actions = 'repositories/' + repo.id + '/actions';
  const endpoint = actions + '/permissions';
  const before = api(endpoint);
  if (before.enabled !== true || before.allowed_actions !== 'all' || before.sha_pinning_required !== false) {
    return 'Skipped. Actions is disabled or restricted. Your existing policy is unchanged.';
  }
  if (api(actions + '/runs?per_page=1').total_count !== 0) {
    return 'Skipped. Workflow history exists. Confirm Verify runs on your next PR.';
  }

  // Re-save only the enabled flag. No disable/restore window or persistent credential.
  api(endpoint, '-X', 'PUT', '-F', 'enabled=true');
  if (!isDeepStrictEqual(before, api(endpoint))) {
    throw new Error('Actions settings changed during setup. Inspect Settings → Actions → General.');
  }
  return 'Saved the existing Actions setting for ' + name + '. Check Verify on your first PR.';
}

function github(endpoint, ...args) {
  const output = execFileSync('gh', ['api', '--hostname', 'github.com', endpoint, ...args], {
    encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'inherit'],
  });
  return output.trim() ? JSON.parse(output) : null;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const origin = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
    console.log(initialize(origin, github));
  } catch (error) {
    console.error(error.code === 'ENOENT' ? 'Install Git and GitHub CLI, then run gh auth login.' : error.message);
    process.exitCode = 1;
  }
}

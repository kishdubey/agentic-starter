import { writeFile } from 'node:fs/promises';

try {
  await writeFile(new URL('../.env.local', import.meta.url), '# Local settings for this checkout.\n', {
    flag: 'wx',
    mode: 0o600,
  });
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
}

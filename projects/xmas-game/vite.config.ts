import { configDefaults, mergeConfig } from 'vitest/config';
import { defineProjectConfig } from '@curiosities/config/vite';

// The balance run is not part of the tests. It needs Emily's consent each
// time: see "Testing" in process/PREFERENCES.md. With consent, this variable
// makes the test command run only the balance run.
const balance = process.env.XMAS_BALANCE === 'consented';

// Served at /<folder name>/ in production.
export default mergeConfig(defineProjectConfig(import.meta.url), {
  test: balance
    ? { include: ['src/tests/balance/**/*.test.ts'] }
    : { exclude: [...configDefaults.exclude, 'src/tests/balance/**'] },
});

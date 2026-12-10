import {execSync} from 'child_process';
import {test} from '../../BaseTest';

test.describe('Env cleanup for domain tests', () => {
  test('Run cleanup: clear all test domains @AdminTests', () => {
    execSync('node scripts/cleanup-domains.js', {stdio: 'inherit', env: process.env});
  });
});

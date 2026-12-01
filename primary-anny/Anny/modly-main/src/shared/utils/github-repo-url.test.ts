import assert from 'node:assert/strict';
import test from 'node:test';
import { parseGitHubRepositoryUrl } from './github-repo-url.ts';

test('accepts canonical HTTPS GitHub repository URLs', () => {
  assert.deepEqual(parseGitHubRepositoryUrl('https://github.com/KingKenStudios/ANNY'), {
    owner: 'KingKenStudios',
    repo: 'ANNY',
    canonicalUrl: 'https://github.com/KingKenStudios/ANNY'
  });
  assert.deepEqual(parseGitHubRepositoryUrl('https://github.com/example/model.git/'), {
    owner: 'example',
    repo: 'model',
    canonicalUrl: 'https://github.com/example/model'
  });
});

test('rejects non-HTTPS URLs and lookalike hosts', () => {
  assert.equal(parseGitHubRepositoryUrl('http://github.com/owner/repo'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com.evil.test/owner/repo'), null);
  assert.equal(parseGitHubRepositoryUrl('https://evil.test/github.com/owner/repo'), null);
});

test('rejects credentials, custom ports, query strings, and fragments', () => {
  assert.equal(parseGitHubRepositoryUrl('https://user@github.com/owner/repo'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com:8443/owner/repo'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner/repo?download=1'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner/repo#readme'), null);
});

test('rejects encoded path separators, traversal, and non-repository paths', () => {
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner%2Frepo'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner/repo/tree/main'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner'), null);
  assert.equal(parseGitHubRepositoryUrl('https://github.com/owner/..'), null);
});

test('rejects malformed and non-string input', () => {
  assert.equal(parseGitHubRepositoryUrl(''), null);
  assert.equal(parseGitHubRepositoryUrl('not a URL'), null);
  assert.equal(parseGitHubRepositoryUrl(null), null);
  assert.equal(parseGitHubRepositoryUrl({ url: 'https://github.com/owner/repo' }), null);
});

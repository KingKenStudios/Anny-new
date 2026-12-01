export interface GitHubRepositoryTarget {
  owner: string;
  repo: string;
  canonicalUrl: string;
}

/**
 * Accept only a canonical HTTPS GitHub repository URL.
 * This parser is shared by the renderer and Electron main process so the
 * renderer can fail early while the privileged IPC boundary validates again.
 */
export function parseGitHubRepositoryUrl(input: unknown): GitHubRepositoryTarget | null {
  if (typeof input !== 'string' || !input.trim()) return null;

  try {
    const url = new URL(input.trim());
    if (
      url.protocol !== 'https:' ||
      url.hostname.toLowerCase() !== 'github.com' ||
      url.username ||
      url.password ||
      url.port ||
      url.search ||
      url.hash
    ) {
      return null;
    }

    const segments = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
    if (segments.length !== 2) return null;

    const [owner, rawRepo] = segments;
    const repo = rawRepo.replace(/\.git$/i, '');
    const validOwner = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(owner);
    const validRepo = /^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(repo) && repo !== '.' && repo !== '..';

    if (!validOwner || !validRepo) return null;

    return {
      owner,
      repo,
      canonicalUrl: 'https://github.com/' + owner + '/' + repo
    };
  } catch {
    return null;
  }
}

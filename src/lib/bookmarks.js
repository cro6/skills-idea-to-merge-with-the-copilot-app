const slugPattern = /^mona-[0-9A-Za-z]{4}$/;

export function normalizeBookmarkUrl(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error('Enter a web address to save.');
  }

  const trimmed = value.trim();
  const candidate = trimmed.startsWith('//')
    ? `https:${trimmed}`
    : /^[A-Za-z][A-Za-z\d+.-]*:/.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error('Enter a valid web address, such as example.com.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname) {
    throw new Error('Use an HTTP or HTTPS web address.');
  }

  return parsed.pathname === '/'
    ? parsed.href.replace(/\/(?=[?#]|$)/, '')
    : parsed.href;
}

function validateBookmark(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.url !== 'string' || typeof value.slug !== 'string' || !slugPattern.test(value.slug)) return false;

  try {
    return { url: normalizeBookmarkUrl(value.url), slug: value.slug };
  } catch {
    return null;
  }
}

export function decodeBookmarks(rawValue) {
  if (typeof rawValue !== 'string' || rawValue.trim() === '') return [];

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) return [];

  return parsed.flatMap((value) => {
    const bookmark = validateBookmark(value);
    return bookmark ? [bookmark] : [];
  });
}

export function formatBookmark(bookmark) {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

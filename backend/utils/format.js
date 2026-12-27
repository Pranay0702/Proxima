// Turns a stored upload path ("uploads/x.png") into a URL the browser can load.
export function toPublicUrl(filePath) {
  if (!filePath) return null;
  if (/^(https?:|data:)/.test(filePath)) return filePath;
  const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || process.env.port || 3000}`;
  return `${serverUrl}/${filePath.replace(/\\/g, '/').replace(/^\/+/, '')}`;
}

export function formatUser(user) {
  const { password, __v, ...rest } = user.toObject ? user.toObject() : user;
  return {
    ...rest,
    profileImage: toPublicUrl(rest.profileImage),
    coverImage: toPublicUrl(rest.coverImage),
  };
}

// Search text comes from users, so it must not be treated as a regex pattern.
export function searchRegex(value) {
  return new RegExp(value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export function isDuplicateKeyError(error) {
  return error?.code === 11000;
}

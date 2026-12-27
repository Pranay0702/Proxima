// "Load more" support for lists sorted newest first. The cursor marks the last item
// already sent, so items added in the meantime cannot cause repeats or gaps.
export const NEWEST_FIRST = { createdAt: -1, _id: -1 };

export function beforeCursor(cursor) {
  const [time, id] = typeof cursor === 'string' ? cursor.split('_') : [];
  const createdAt = new Date(Number(time));
  if (!time || !/^[a-f\d]{24}$/i.test(id ?? '') || Number.isNaN(createdAt.getTime())) return {};
  return { $or: [{ createdAt: { $lt: createdAt } }, { createdAt, _id: { $lt: id } }] };
}

// Pass one item more than the page size: its presence means there is another page.
export function toPage(items, size) {
  const page = items.slice(0, size);
  const last = page.at(-1);
  return { page, nextCursor: items.length > size ? `${last.createdAt.getTime()}_${last._id}` : null };
}

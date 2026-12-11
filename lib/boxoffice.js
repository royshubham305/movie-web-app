function dayNumber(day) {
  const match = String(day ?? '').match(/\d+/);
  return match ? Number(match[0]) : null;
}

export function sortBoxOfficeRows(rows) {
  if (!Array.isArray(rows)) return [];

  return [...rows].sort((a, b) => {
    const dayA = dayNumber(a?.day);
    const dayB = dayNumber(b?.day);

    if (dayA === null && dayB === null) return 0;
    if (dayA === null) return 1;
    if (dayB === null) return -1;
    return dayA - dayB;
  });
}

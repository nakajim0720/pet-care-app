const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

const getJstDateObject = (date: Date = new Date()): Date => {
  return new Date(date.getTime() + JST_OFFSET_MS);
};

export const getTodayJst = (date: Date = new Date()): string => {
  const jst = getJstDateObject(date);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jst.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getNowTimeJst = (date: Date = new Date()): string => {
  const jst = getJstDateObject(date);
  const hours = String(jst.getUTCHours()).padStart(2, '0');
  const minutes = String(jst.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export const formatDateJp = (dateJst: string): string => {
  const parts = dateJst.split('-');
  if (parts.length !== 3) {
    return dateJst;
  }
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return `${month}月${day}日`;
};

export const formatFullDateJp = (dateJst: string): string => {
  const parts = dateJst.split('-');
  if (parts.length !== 3) {
    return dateJst;
  }
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  return `${year}年${month}月${day}日`;
};

export const calculateAgeLabel = (birthDateJst: string): string => {
  if (!birthDateJst) {
    return '';
  }
  const parts = birthDateJst.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return '';
  }
  const todayParts = getTodayJst().split('-').map(Number);
  let years = todayParts[0] - parts[0];
  let months = todayParts[1] - parts[1];
  if (todayParts[2] < parts[2]) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years < 0) {
    return '';
  }
  if (years === 0) {
    return `${months}か月`;
  }
  return `${years}歳${months}か月`;
};
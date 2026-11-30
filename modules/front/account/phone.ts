export function digits(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) % 16));
}

export function mobileNumber(value: string) {
  return digits(value)
    .replace(/[\s()-]/g, '')
    .replace(/^(?:\+98|0098|98)(?=9\d{9}$)/, '0')
    .replace(/^9(?=\d{9}$)/, '09');
}

export function persianDigits(value: string) {
  return value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
}

export function formatMobile(value: string) {
  return value.replace(/^(0\d{3})(\d{3})(\d{0,4})$/, (_, prefix, middle, end) =>
    [prefix, middle, end].filter(Boolean).join(' '),
  );
}

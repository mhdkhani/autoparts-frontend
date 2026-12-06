/** Account field rules shared by the admin and storefront modules. */
export class CustomerValidation {
  static normalizeDigits(value: string): string {
    return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) % 16));
  }

  static isMobile(value: string): boolean {
    return /^09[0-9]{9}$/.test(this.normalizeDigits(value));
  }

  static isPostalCode(value: string): boolean {
    return /^[0-9]{10}$/.test(this.normalizeDigits(value));
  }

  static isEmail(value: string): boolean {
    const at = value.lastIndexOf('@');
    if (at < 1 || value.length > 254) return false;
    const local = value.slice(0, at);
    const host = value.slice(at + 1);
    const bytes = new TextEncoder();
    if (bytes.encode(local).length > 64 || bytes.encode(host).length > 254 || value.includes('\0')) return false;
    const domain = host.split('.');
    const atom = /^[\p{L}\p{M}\p{N}!#$%&'*+/=?^_\x60{|}~-]+$/u;
    const quoted = /^"(?:[^"\\\r\n]|\\[^\r\n])*"$/.test(local);
    if (!quoted && !local.split('.').every(part => atom.test(part))) return false;
    const label = /^[\p{L}\p{N}](?:[\p{L}\p{M}\p{N}-]{0,61}[\p{L}\p{N}])?$/u;
    return domain.length >= 2 && domain.every(part => label.test(part))
      && /^(?:[\p{L}\p{M}]{2,}|xn--[a-z0-9-]+)$/iu.test(domain[domain.length - 1]);
  }

  static normalizeNationalId(value: string): string {
    const digits = this.normalizeDigits(value);
    return /^[0-9]{8,10}$/.test(digits) ? digits.padStart(10, '0') : digits;
  }

  static isNationalId(value: string): boolean {
    const digits = this.normalizeNationalId(value);
    if (digits.slice(3, 9) === '000000') return false;
    if (!/^[0-9]{10}$/.test(digits) || /^(\d)\1{9}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
    const remainder = sum % 11;
    return Number(digits[9]) === (remainder < 2 ? remainder : 11 - remainder);
  }

  static isPassword(value: string): boolean {
    return value.length >= 8 && value.length <= 128 && !/[^A-Za-z0-9!@#$%]/.test(value);
  }
}

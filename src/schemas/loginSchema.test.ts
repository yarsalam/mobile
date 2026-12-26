import {loginSchema} from './authSchemas';
import {convertPersianNumbersToEnglish} from '../utils/convertNumToEn';

describe('loginSchema', () => {
  it.each([
    ['ASCII digits', '09123456789'],
    ['Persian digits', '۰۹۱۲۳۴۵۶۷۸۹'],
    ['Arabic-Indic digits', '٠٩١٢٣٤٥٦٧٨٩'],
  ])('accepts a valid phone using %s', (_label, phone) => {
    expect(loginSchema.safeParse({phone, password: 'secret'}).success).toBe(true);
  });

  it('rejects an empty phone and password', () => {
    const result = loginSchema.safeParse({phone: '', password: ''});
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map(issue => issue.path[0])).toEqual(
        expect.arrayContaining(['phone', 'password']),
      );
    }
  });

  it.each(['9123456789', '0912345678', '091234567890'])(
    'rejects malformed phone %s',
    phone => {
      expect(loginSchema.safeParse({phone, password: 'secret'}).success).toBe(false);
    },
  );

  it('normalizes Persian and Arabic-Indic digits before sending login data', () => {
    expect(convertPersianNumbersToEnglish('۰۹۱۲۳۴۵۶۷۸۹')).toBe('09123456789');
    expect(convertPersianNumbersToEnglish('٠٩١٢٣٤٥٦٧٨٩')).toBe('09123456789');
  });
});

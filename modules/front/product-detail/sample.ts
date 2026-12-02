export type BrakePad = {
  brand: string;
  number: string;
  price: number;
  rear?: boolean;
  freeShipping: boolean;
  thickness: string;
  standard?: string;
  accessories?: string;
};

export const brakePads: BrakePad[] = [
  { brand: 'BREMBO', number: 'BR-OP24-F01', price: 3450000, freeShipping: true, thickness: '۱۷٫۰', standard: 'ECE R90', accessories: 'همراه با لوازم نصب' },
  { brand: 'TRW', number: 'TR-OP24-F02', price: 2980000, freeShipping: true, thickness: '۱۷٫۰', accessories: 'دارای شیم ضدصدا' },
  { brand: 'ATE', number: 'AT-OP24-F03', price: 3150000, freeShipping: true, thickness: '۱۷٫۵', standard: 'ECE R90', accessories: 'همراه با لوازم نصب' },
  { brand: 'BOSCH', number: 'BO-OP24-F04', price: 2650000, freeShipping: true, thickness: '۱۷٫۰', standard: 'ECE R90' },
  { brand: 'TEXTAR', number: 'TX-OP24-R05', price: 2390000, rear: true, freeShipping: true, thickness: '۱۵٫۰', accessories: 'بدون لوازم نصب' },
  { brand: 'FERODO', number: 'FE-OP24-R06', price: 2180000, rear: true, freeShipping: false, thickness: '۱۵٫۰', standard: 'ECE R90' },
  { brand: 'MINTEX', number: 'MI-OP24-R07', price: 1990000, rear: true, freeShipping: false, thickness: '۱۵٫۰', standard: 'ECE R90' },
  { brand: 'STARK', number: 'ST-OP24-F08', price: 1450000, freeShipping: false, thickness: '۱۷٫۰' },
];

export const titleOf = (pad: BrakePad) => pad.brand + ' ' + pad.number + ' لنت ترمز دیسکی (ست)';
export const vehicle = { brand: 'کیا', model: 'اپتیما', trim: '2.4 GDI' };
export const fitLabel = 'کیا اپتیما ۲.۴ GDI G4KJ';
export const partPath = (pad: BrakePad) => pad === brakePads[0] ? '/product/test' : '/product/test?part=' + pad.number;

export function specifications(pad: BrakePad) {
  const values: [string, string, 'ltr'?][] = [
    ['محل نصب', pad.rear ? 'محور عقب' : 'محور جلو'],
    ['کنتاکت هشدار سایش', pad.rear ? 'بدون کنتاکت هشدار سایش' : 'با هشدار صوتی سایش'],
    ['عرض', (pad.rear ? '۹۹٫۴' : '۱۴۱٫۲') + ' میلی‌متر'],
    ['ارتفاع', (pad.rear ? '۴۱٫۳' : '۵۸٫۸') + ' میلی‌متر'],
    ['ضخامت', pad.thickness + ' میلی‌متر'],
    ['سیستم ترمز', 'MANDO', 'ltr'],
  ];
  if (pad.standard) values.push(['استاندارد', pad.standard, 'ltr']);
  if (pad.accessories) values.push(['اطلاعات تکمیلی', pad.accessories]);
  values.push(['تعداد در بسته', '۴ عدد (یک محور)']);
  return values;
}

export const sections = [
  ['cps-specs', 'مشخصات فنی'],
  ['cps-equiv', 'شماره فنی و معادل‌ها'],
  ['cps-fit', 'خودروهای سازگار'],
  ['cps-desc', 'توضیحات'],
  ['cps-reviews', 'نظرات'],
  ['cps-faq', 'پرسش‌های رایج'],
] as const;

export const questions = [
  ['از کجا مطمئن شوم این قطعه با خودروی من سازگار است؟', 'خودروی خود را در «انتخاب خودرو» ثبت کنید؛ سازگاری در همین صفحه نمایش داده می‌شود. با ثبت شماره شاسی، کارشناس ما پیش از ارسال هم بررسی می‌کند.'],
  ['اگر قطعه مناسب نبود، چطور مرجوع کنم؟', 'تا ۷ روز پس از تحویل، اگر قطعه نصب نشده و بسته‌بندی آن سالم باشد، از بخش «سفارش‌های من» درخواست مرجوعی ثبت کنید.'],
  ['ارسال چقدر طول می‌کشد؟', 'ارسال با پست پیشتاز ۳ تا ۵ روز کاری و در تهران با پیک کارتو پارت معمولاً روز کاری بعد انجام می‌شود.'],
];

import { vehicleSummary } from '@shared/vehicle-summary';
export type Vehicle = {
  groupEn: string | null;
  makeEn: string | null;
  modelEn: string | null;
  modelSlug: string;
  faceliftFrom: string | null;
  faceliftTo: string | null;
  faceliftMarket: string | null;
  id: number;
  group: string | null;
  makeId: number;
  make: string;
  modelId: number;
  model: string;
  generationId: number;
  generation: string;
  chassis: string | null;
  fromYear: number | null;
  toYear: number | null;
  facelift: string | null;
  trimEn: string | null;
  variant: string | null;
  imageUrl: string | null;
  trim: string | null;
  engineCode: string | null;
  displacementCc: number | null;
  fuel: string | null;
  aspiration: string | null;
  powerHp: number | null;
  gearboxCode: string | null;
  gearboxType: string | null;
  gears: number | null;
  market: string | null;
  drive: string | null;
  doors: number | null;
  productionFrom: string | null;
  productionTo: string | null;
  modification: string | null;
  framePrefix: string | null;
  source: string | null;
  externalId: string | null;
  status: string;
};
export const vehicleStates: Record<string, string> = { draft: 'پیش‌نویس', reviewed: 'بازبینی‌شده', published: 'منتشرشده' };
export const fitmentStates: Record<string, string> = {
  verified: 'سازگارِ تأییدشده',
  conditional: 'مشروط',
  needs_review: 'نیازمند بررسی',
  incompatible: 'ناسازگار',
  unknown: 'نامعلوم',
};
export type FitmentRule = {
  effect: string;
  fromDate?: string | null;
  toDate?: string | null;
  axle?: string | null;
  side?: string | null;
  steering?: string | null;
  withEquipment?: string | null;
  withoutEquipment?: string | null;
  source?: string | null;
};
export type Fitment = {
  configId: number;
  status: string;
  source?: string | null;
  note?: string | null;
  rules: FitmentRule[];
};
export function vehicleName(v: Vehicle) {
  return vehicleSummary(v) + ' · #' + v.id;
}

export type Standard = {
  issuer: string;
  code: string;
  revision?: string | null;
  source: string;
  application?: string;
  claimType?: string;
};

export type VehicleFieldKey = Exclude<keyof Vehicle, 'id' | 'makeId' | 'modelId' | 'generationId' | 'status'>;
type Spec = [VehicleFieldKey, string, ('number' | 'period' | 'required')?];
export const vehicleGroups: { name: string; fields: Spec[] }[] = [
  {
    name: 'هویت خودرو',
    fields: [
      ['group', 'گروه خودروسازی'],
      ['groupEn', 'نام انگلیسی گروه'],
      ['make', 'برند خودرو', 'required'],
      ['makeEn', 'نام انگلیسی برند'],
      ['model', 'مدل', 'required'],
      ['modelEn', 'نام انگلیسی مدل'],
      ['modelSlug', 'نامک مدل'],
      ['generation', 'نسل', 'required'],
      ['chassis', 'کد اتاق'],
      ['fromYear', 'سال شروع نسل', 'number'],
      ['toYear', 'سال پایان نسل', 'number'],
      ['facelift', 'فیس‌لیفت'],
      ['faceliftFrom', 'آغاز فیس‌لیفت (YYYY-MM-DD)'],
      ['faceliftTo', 'پایان فیس‌لیفت (YYYY-MM-DD)'],
      ['faceliftMarket', 'بازار فیس‌لیفت'],
      ['trim', 'نام فارسی تیپ'],
      ['trimEn', 'نام انگلیسی تیپ'],
      ['variant', 'نسخه خودرو (واریانت)'],
    ],
  },
  {
    name: 'مشخصات فنی نسخه',
    fields: [
      ['engineCode', 'کد موتور'],
      ['displacementCc', 'حجم موتور (cc)', 'number'],
      ['fuel', 'سوخت'],
      ['aspiration', 'تنفس موتور'],
      ['powerHp', 'قدرت موتور (hp)', 'number'],
      ['gearboxCode', 'کد گیربکس'],
      ['gearboxType', 'نوع گیربکس'],
      ['gears', 'تعداد دنده', 'number'],
      ['drive', 'انتقال نیرو'],
      ['doors', 'تعداد در', 'number'],
      ['market', 'بازار عرضه'],
      ['productionFrom', 'تولید از', 'period'],
      ['productionTo', 'تولید تا', 'period'],
      ['modification', 'کد نسخه فنی'],
      ['framePrefix', 'پیشوند شاسی'],
    ],
  },
  {
    name: 'منبع و بازبینی',
    fields: [
      ['source', 'مرجع یا نشانی کاتالوگ'],
      ['externalId', 'شناسه نسخه در منبع'],
    ],
  },
];

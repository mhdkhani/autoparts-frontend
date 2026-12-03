export type ThemeProduct = {
  name: string;
  brand: string;
  image: string;
  vehicleBrand?: string;
  model?: string;
};
const catalog = {
  brakeDisc: {
    name: "دیسک ترمز جلو",
    vehicleBrand: "هیوندای",
    brand: "هیوندای",
    image: "/home/4651b35c4b75.webp",
  },
  controlArm: {
    name: "طبق جلو راست",
    vehicleBrand: "هیوندای",
    brand: "هیوندای",
    image: "/home/58515d378a61.webp",
  },
  hydraulicPump: {
    name: "پمپ هیدرولیک",
    vehicleBrand: "هیوندای",
    model: "توسان",
    brand: "توسان",
    image: "/home/4813438ad102.webp",
  },
  cylinderHead: {
    name: "سرسیلندر",
    vehicleBrand: "کیا",
    brand: "کیا",
    image: "/home/c70bdf23d4c8.webp",
  },
  compressor: {
    name: "کمپرسور کولر",
    brand: "هیوندای",
    image: "/home/7495a514f843.webp",
  },
  oxygenSensor: {
    name: "سنسور اکسیژن",
    vehicleBrand: "کیا",
    brand: "کیا",
    image: "/home/b77ff78644a9.webp",
  },
  fuelPump: {
    name: "پمپ بنزین",
    vehicleBrand: "هیوندای",
    model: "توسان",
    brand: "توسان",
    image: "/home/476c80cf9e62.webp",
  },
  wheels: {
    name: "رینگ و لاستیک",
    vehicleBrand: "هیوندای",
    brand: "هیوندای",
    image: "/home/dfc49f08fdec.webp",
  },
  radiator: {
    name: "رادیاتور",
    brand: "کیا",
    image: "/home/f295d47c56e5.webp",
  },
} satisfies Record<string, ThemeProduct>;
export const products: ThemeProduct[] = Object.values(catalog);
export const vehicleFamilies = [
  { code: "jac", name: "JAC", brand: "جک" },
  { code: "hyundai", name: "HYUNDAI", brand: "هیوندای" },
  { code: "chery", name: "CHERY", brand: "چری" },
  { code: "suzuki", name: "SUZUKI", brand: "سوزوکی" },
  { code: "kia", name: "KIA", brand: "کیا" },
  { code: "mvm", name: "MVM", brand: "MVM" },
  { code: "fownix", name: "FOWNIX", brand: "فونیکس" },
];
export const topProductTabs = [
  {
    label: "جدیدترین‌ها",
    items: [
      catalog.oxygenSensor,
      catalog.fuelPump,
      catalog.wheels,
      catalog.radiator,
      catalog.brakeDisc,
      catalog.controlArm,
    ],
  },
  {
    label: "پرفروش‌ترین‌ها",
    items: [
      catalog.brakeDisc,
      catalog.controlArm,
      catalog.hydraulicPump,
      catalog.compressor,
      catalog.fuelPump,
      catalog.cylinderHead,
    ],
  },
  {
    label: "پربازدیدترین‌ها",
    items: [
      catalog.wheels,
      catalog.oxygenSensor,
      catalog.cylinderHead,
      catalog.radiator,
      catalog.hydraulicPump,
      catalog.brakeDisc,
    ],
  },
];
export const categories: {
  anchor: string;
  name: string;
  image: string;
  items: ThemeProduct[];
}[] = [
  {
    anchor: "part-category-0",
    name: "سیستم ترمز",
    image: "/home/31eb21327044.webp",
    items: [catalog.brakeDisc],
  },
  {
    anchor: "part-category-1",
    name: "سیستم تعلیق",
    image: "/home/f73eb2435c07.webp",
    items: [catalog.controlArm, catalog.hydraulicPump],
  },
  {
    anchor: "part-category-2",
    name: "موتور و قطعات موتوری",
    image: "/home/fa296b29ff24.webp",
    items: [catalog.cylinderHead, catalog.fuelPump],
  },
  {
    anchor: "part-category-3",
    name: "گیربکس و انتقال قدرت",
    image: "/home/15f6a15bc2a0.webp",
    items: [],
  },
  {
    anchor: "part-category-4",
    name: "روغن و مایعات",
    image: "/home/b2723654458e.webp",
    items: [],
  },
  {
    anchor: "part-category-5",
    name: "فیلترها",
    image: "/home/0c1ba167f5bf.webp",
    items: [],
  },
  {
    anchor: "part-category-6",
    name: "سیستم برق و الکترونیک",
    image: "/home/64ee4aa93373.webp",
    items: [catalog.oxygenSensor],
  },
  {
    anchor: "part-category-7",
    name: "تسمه و مجموعه تایم",
    image: "/home/c97daeccb404.webp",
    items: [],
  },
  {
    anchor: "part-category-8",
    name: "اکسسوری‌ها",
    image: "/home/a788fb42f1e1.webp",
    items: [catalog.wheels],
  },
];
export const vehicles: Record<string, Record<string, string[]>> = {
  هیوندای: {
    توسان: ["ix35", "TL"],
    سانتافه: ["DM", "TM"],
    النترا: ["MD", "AD"],
  },
  کیا: {
    اپتیما: ["2.4 GDI"],
    اسپورتیج: ["SL", "QL"],
    سراتو: ["TD", "YD"],
    سورنتو: ["XM", "UM"],
  },
  چری: {
    "آریزو ۵": ["تنفس طبیعی", "توربو"],
    "تیگو ۷": ["توربو"],
    "تیگو ۵": ["۲.۰"],
  },
  سوزوکی: {
    "گرند ویتارا": ["۲.۰", "۲.۴"],
    بالنو: ["۱.۵"],
    جیمنی: ["۱.۵"],
  },
  جک: {
    S5: ["۲.۰ توربو", "۱.۵ توربو"],
    J4: ["۱.۵"],
  },
  MVM: {
    X22: ["معمولی", "پرو"],
    X55: ["معمولی", "پرو"],
    X33: ["معمولی", "اسپرت"],
  },
};

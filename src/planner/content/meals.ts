import type { Meal, MenuDay } from '../types';

export type Group = 'Rau củ' | 'Trái cây' | 'Đạm' | 'Tinh bột' | 'Sữa & thay thế' | 'Hạt & gia vị';
export interface Dish { id: string; name: string; meal: Meal[]; tags: string[]; items: [name: string, group: Group][] }

const d = (id: string, name: string, meal: Meal[], tags: string[], items: [string, Group][]): Dish => ({ id, name, meal, tags, items });
const M: Meal[] = ['lunch', 'dinner'];

export const DISHES: Dish[] = [
  d('oat', 'Yến mạch nấu sữa, chuối và hạt chia', ['breakfast'], ['Canxi', 'Omega-3', 'Nguyên hạt'], [['Yến mạch', 'Tinh bột'], ['Sữa tươi tiệt trùng', 'Sữa & thay thế'], ['Chuối', 'Trái cây'], ['Hạt chia', 'Hạt & gia vị']]),
  d('eggtoast', 'Bánh mì nguyên cám, trứng chín kỹ, cà chua', ['breakfast'], ['Choline', 'Nguyên hạt'], [['Bánh mì nguyên cám', 'Tinh bột'], ['Trứng', 'Đạm'], ['Cà chua', 'Rau củ']]),
  d('phoga', 'Phở gà nhiều rau', ['breakfast', 'dinner'], ['Đạm'], [['Bánh phở', 'Tinh bột'], ['Ức gà', 'Đạm'], ['Giá, rau thơm', 'Rau củ']]),
  d('chaotom', 'Cháo tôm đậu xanh', ['breakfast'], ['Folate', 'I-ốt'], [['Gạo', 'Tinh bột'], ['Đậu xanh', 'Hạt & gia vị'], ['Tôm', 'Đạm']]),
  d('sweetpot', 'Khoai lang, trứng luộc, sữa đậu nành', ['breakfast'], ['Choline', 'Beta-carotene'], [['Khoai lang', 'Tinh bột'], ['Trứng', 'Đạm'], ['Sữa đậu nành tăng cường canxi', 'Sữa & thay thế']]),
  d('bunbo', 'Bún bò nạc chín kỹ, rau sống rửa sạch trụng', ['breakfast', 'lunch'], ['Sắt', 'Kẽm', 'B12'], [['Bún', 'Tinh bột'], ['Thịt bò nạc', 'Đạm'], ['Giá, rau thơm', 'Rau củ']]),
  d('avocado', 'Bánh mì nguyên cám, bơ, trứng chín', ['breakfast'], ['Folate', 'Choline'], [['Bánh mì nguyên cám', 'Tinh bột'], ['Quả bơ', 'Trái cây'], ['Trứng', 'Đạm']]),
  d('salmon', 'Cá hồi áp chảo, bông cải hấp, cơm gạo lứt', M, ['Omega-3', 'Vitamin D', 'Folate'], [['Cá hồi', 'Đạm'], ['Bông cải xanh', 'Rau củ'], ['Gạo lứt', 'Tinh bột']]),
  d('beefspin', 'Bò xào rau chân vịt, cơm gạo lứt', M, ['Sắt', 'Folate', 'Kẽm'], [['Thịt bò nạc', 'Đạm'], ['Rau chân vịt', 'Rau củ'], ['Gạo lứt', 'Tinh bột']]),
  d('tofutom', 'Đậu phụ sốt cà chua, canh cải xanh tôm', M, ['Canxi', 'Folate'], [['Đậu phụ', 'Đạm'], ['Cà chua', 'Rau củ'], ['Cải xanh', 'Rau củ'], ['Tôm', 'Đạm'], ['Gạo', 'Tinh bột']]),
  d('tilapia', 'Cá rô phi hấp gừng, rau muống luộc', M, ['Đạm', 'Ít thủy ngân'], [['Cá rô phi', 'Đạm'], ['Rau muống', 'Rau củ'], ['Gừng', 'Hạt & gia vị'], ['Gạo', 'Tinh bột']]),
  d('chickpump', 'Gà kho gừng, canh bí đỏ', M, ['Đạm', 'Beta-carotene'], [['Thịt gà', 'Đạm'], ['Bí đỏ', 'Rau củ'], ['Gừng', 'Hạt & gia vị'], ['Gạo', 'Tinh bột']]),
  d('sardine', 'Cá mòi sốt cà, salad dưa chuột, khoai lang', M, ['Omega-3', 'Canxi'], [['Cá mòi', 'Đạm'], ['Cà chua', 'Rau củ'], ['Dưa chuột', 'Rau củ'], ['Khoai lang', 'Tinh bột']]),
  d('lentil', 'Canh đậu lăng cà rốt, trứng rán chín, rau cải', M, ['Folate', 'Sắt', 'Chất xơ'], [['Đậu lăng', 'Hạt & gia vị'], ['Cà rốt', 'Rau củ'], ['Trứng', 'Đạm'], ['Cải ngọt', 'Rau củ'], ['Gạo', 'Tinh bột']]),
  d('porkmushroom', 'Thịt nạc xào nấm và ớt chuông', M, ['Vitamin C', 'Đạm'], [['Thịt lợn nạc', 'Đạm'], ['Nấm', 'Rau củ'], ['Ớt chuông', 'Rau củ'], ['Gạo', 'Tinh bột']]),
  d('clam', 'Canh nghêu nấu chín kỹ với thì là, rau dền', M, ['B12', 'Sắt'], [['Nghêu', 'Đạm'], ['Rau dền', 'Rau củ'], ['Cà chua', 'Rau củ'], ['Gạo', 'Tinh bột']]),
  d('shrimpaspar', 'Tôm xào măng tây', M, ['Folate', 'I-ốt'], [['Tôm', 'Đạm'], ['Măng tây', 'Rau củ'], ['Gạo lứt', 'Tinh bột']]),
  d('beefpumpkin', 'Bò hầm cà rốt khoai tây', M, ['Sắt', 'Kẽm', 'Choline'], [['Thịt bò nạc', 'Đạm'], ['Cà rốt', 'Rau củ'], ['Khoai tây', 'Tinh bột']]),
  d('yogfruit', 'Sữa chua và ổi', ['snack'], ['Canxi', 'Vitamin C'], [['Sữa chua', 'Sữa & thay thế'], ['Ổi', 'Trái cây']]),
  d('nuts', 'Hạt bí, óc chó và cam', ['snack'], ['Kẽm', 'Omega-3', 'Vitamin C'], [['Hạt bí', 'Hạt & gia vị'], ['Óc chó', 'Hạt & gia vị'], ['Cam', 'Trái cây']]),
  d('papaya', 'Đu đủ chín và sữa tươi tiệt trùng', ['snack'], ['Beta-carotene', 'Canxi'], [['Đu đủ chín', 'Trái cây'], ['Sữa tươi tiệt trùng', 'Sữa & thay thế']]),
  d('corn', 'Ngô luộc và một quả chuối', ['snack'], ['Chất xơ'], [['Ngô', 'Tinh bột'], ['Chuối', 'Trái cây']]),
  d('almond', 'Hạnh nhân và thanh long', ['snack'], ['Vitamin E', 'Chất xơ'], [['Hạnh nhân', 'Hạt & gia vị'], ['Thanh long', 'Trái cây']]),
  d('cheese', 'Phô mai tiệt trùng và táo', ['snack'], ['Canxi'], [['Phô mai tiệt trùng', 'Sữa & thay thế'], ['Táo', 'Trái cây']]),
  d('edamame', 'Đậu nành luộc', ['snack'], ['Folate', 'Choline'], [['Đậu nành non', 'Hạt & gia vị']]),
];
export const DISH = new Map(DISHES.map((x) => [x.id, x]));
export const MEALS: [Meal, string][] = [['breakfast', 'Sáng'], ['lunch', 'Trưa'], ['dinner', 'Tối'], ['snack', 'Phụ']];
export const DAYS = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];

const WEEK: [string, string, string, string][] = [
  ['oat', 'beefspin', 'tofutom', 'yogfruit'], ['eggtoast', 'salmon', 'chickpump', 'nuts'], ['chaotom', 'lentil', 'porkmushroom', 'papaya'],
  ['sweetpot', 'chickpump', 'tilapia', 'almond'], ['avocado', 'beefpumpkin', 'shrimpaspar', 'cheese'], ['phoga', 'sardine', 'clam', 'edamame'], ['bunbo', 'tofutom', 'lentil', 'corn'],
];
export const defaultMenu = (): MenuDay[] => WEEK.map(([breakfast, lunch, dinner, snack]) => ({ breakfast, lunch, dinner, snack }));

export const PRIORITY_GROUPS: { who: 'wife' | 'husband' | 'couple'; text: string }[] = [
  { who: 'wife', text: 'Rau lá xanh đậm, đậu (folate)' }, { who: 'wife', text: 'Thịt nạc, nghêu chín, đậu phụ (sắt)' }, { who: 'wife', text: 'Trứng, đậu nành (choline)' },
  { who: 'wife', text: 'Sữa, sữa chua, cá nhỏ (canxi)' }, { who: 'husband', text: 'Hạt bí, thịt bò, cua (kẽm)' }, { who: 'husband', text: 'Ổi, cam, ớt chuông (vitamin C)' },
  { who: 'couple', text: 'Cá ít thủy ngân 2–3 bữa/tuần' }, { who: 'couple', text: 'Ngũ cốc nguyên hạt thay một phần cơm trắng' },
];

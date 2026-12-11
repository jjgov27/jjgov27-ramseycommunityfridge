export type StorageLocation = 'fridge' | 'freezer';

export interface InwardItem {
  id: string;
  item: string;
  category: string;
  qty_in: number;
  unit: string;
  date_in: string;
  time_in: string;
  donor: string;
  entered_by: string;
  best_before: string;
  storage: StorageLocation;
  total_taken: number;
  total_wasted: number;
  qty_remaining: number;
  status: 'available' | 'partial' | 'gone';
  moved_to: string;
  moved_date: string;
  unit_value: number;
}

export interface OutwardEntry {
  id: number;
  inward_id: string;
  item: string;
  category: string;
  storage: StorageLocation;
  qty_taken: number;
  date_taken: string;
  time_taken: string;
  taken_by: string;
  recorded_by: string;
  source: string;
  donor: string;
}

export interface WastageEntry {
  id: number;
  inward_id: string;
  item: string;
  category: string;
  storage: StorageLocation;
  qty_wasted: number;
  reason: string;
  date_wasted: string;
  reported_by: string;
  notes: string;
  weight_kg: number;
  donor: string;
}

export interface CustomItem {
  id: number;
  name: string;
  category: string;
}

export interface Volunteer {
  id: number;
  name: string;
  initials: string;
}

export interface Donor {
  id: number;
  name: string;
}

export interface Collector {
  id: number;
  name: string;
}

export interface CustomCategory {
  id: number;
  name: string;
  colour: string;
}

export interface ArchivedRecord {
  id: string;
  item: string;
  category: string;
  qty_in: number;
  unit: string;
  date_in: string;
  storage: StorageLocation;
  donor: string;
  best_before: string;
  total_taken: number;
  total_wasted: number;
  archived_date: string;
  outwards_json: string;
  wastage_json: string;
  unit_value: number;
}

export interface Delivery {
  id: number;
  date: string;
  time: string;
  donor: string;
  total_weight_kg: number;
  item_count: number;
  received_by: string;
  notes: string;
  source: string;
  total_value: number;
}

export interface VisitorWeek {
  id: number;
  week_date: string;
  total: number;
  new_visitors: number;
  male: number;
  female: number;
  recorded_by: string;
  notes: string;
}

export type TabName = 'dashboard' | 'inwards' | 'deliveries' | 'outwards' | 'wastage' | 'items' | 'reports' | 'history' | 'admin';

export const CATEGORIES = [
  'Bakery', 'Chilled', 'Condiments', 'Dairy', 'Drinks', 'Dry Goods',
  'Eggs', 'Fish', 'Frozen', 'Fruit', 'Meat', 'Produce', 'Ready Meals', 'Snacks', 'Vegetables', 'Other'
] as const;

export const CATEGORY_COLOURS: Record<string, string> = {
  'Bakery':      'bg-amber-100 text-amber-800 border-amber-300',
  'Chilled':     'bg-sky-100 text-sky-800 border-sky-300',
  'Dairy':       'bg-blue-100 text-blue-800 border-blue-300',
  'Drinks':      'bg-cyan-100 text-cyan-800 border-cyan-300',
  'Dry Goods':   'bg-stone-100 text-stone-800 border-stone-300',
  'Eggs':        'bg-yellow-50 text-yellow-800 border-yellow-300',
  'Fish':        'bg-teal-100 text-teal-800 border-teal-300',
  'Frozen':      'bg-indigo-100 text-indigo-800 border-indigo-300',
  'Meat':        'bg-red-100 text-red-800 border-red-300',
  'Produce':     'bg-green-100 text-green-800 border-green-300',
  'Ready Meals': 'bg-orange-100 text-orange-800 border-orange-300',
  'Snacks':      'bg-pink-100 text-pink-800 border-pink-300',
  'Fruit':       'bg-lime-100 text-lime-800 border-lime-300',
  'Vegetables':  'bg-emerald-100 text-emerald-800 border-emerald-300',
  'Condiments':  'bg-yellow-100 text-yellow-800 border-yellow-300',
  'Other':       'bg-gray-100 text-gray-800 border-gray-300',
};

export function getAllCategories(customCats: CustomCategory[]): string[] {
  const all = new Set([...CATEGORIES, ...customCats.map(c => c.name)]);
  return [...all].sort();
}

export function getCategoryColour(cat: string, customCats: CustomCategory[]): string {
  if (CATEGORY_COLOURS[cat]) return CATEGORY_COLOURS[cat];
  const custom = customCats.find(c => c.name === cat);
  // Return tailwind-like classes using a generic approach for custom colours
  return custom ? `bg-gray-100 border-gray-300` : 'bg-gray-100 text-gray-800 border-gray-300';
}

export function getCategoryHexColour(cat: string, customCats: CustomCategory[]): string {
  // Hex colours for pie charts etc
  const HEX_MAP: Record<string, string> = {
    'Bakery': '#f59e0b', 'Chilled': '#0ea5e9', 'Condiments': '#eab308',
    'Dairy': '#3b82f6', 'Drinks': '#06b6d4', 'Dry Goods': '#78716c',
    'Frozen': '#6366f1', 'Fruit': '#84cc16', 'Meat': '#ef4444',
    'Produce': '#22c55e', 'Ready Meals': '#f97316', 'Snacks': '#ec4899',
    'Vegetables': '#10b981', 'Other': '#6b7280'
  };
  if (HEX_MAP[cat]) return HEX_MAP[cat];
  const custom = customCats.find(c => c.name === cat);
  return custom?.colour || '#6b7280';
}

export const UNITS = ['items', 'kg', 'litres', 'packs', 'loaves', 'bags', 'boxes', 'tins'] as const;

export const WASTAGE_REASONS = [
  'Past Expiry', 'Damaged', 'Spoiled', 'Contaminated', 'Unknown'
] as const;

export const REFERENCE_ITEMS: Record<string, string> = {
  'Whole Milk': 'Dairy',
  'Semi Skimmed Milk': 'Dairy',
  'Skimmed Milk': 'Dairy',
  'Butter': 'Dairy',
  'Cheese': 'Dairy',
  'Yoghurt': 'Dairy',
  'Eggs': 'Dairy',
  'White Bread': 'Bakery',
  'Brown Bread': 'Bakery',
  'Baguette': 'Bakery',
  'Croissants': 'Bakery',
  'Muffins': 'Bakery',
  'Scones': 'Bakery',
  'Rolls': 'Bakery',
  'Chicken Breast': 'Meat',
  'Beef Mince': 'Meat',
  'Pork Chops': 'Meat',
  'Sausages': 'Meat',
  'Bacon': 'Meat',
  'Ham': 'Meat',
  'Lamb Chops': 'Meat',
  'Apples': 'Produce',
  'Bananas': 'Produce',
  'Oranges': 'Produce',
  'Carrots': 'Produce',
  'Potatoes': 'Produce',
  'Onions': 'Produce',
  'Tomatoes': 'Produce',
  'Lettuce': 'Produce',
  'Cucumber': 'Produce',
  'Peppers': 'Produce',
  'Mushrooms': 'Produce',
  'Broccoli': 'Produce',
  'Radishes': 'Produce',
  'Pasta': 'Dry Goods',
  'Rice': 'Dry Goods',
  'Beans': 'Dry Goods',
  'Soup': 'Dry Goods',
  'Cereal': 'Dry Goods',
  'Tea': 'Drinks',
  'Coffee': 'Drinks',
  'Orange Juice': 'Drinks',
  'Water': 'Drinks',
  'Lasagne': 'Ready Meals',
  "Shepherd's Pie": 'Ready Meals',
  'Toad In The Hole': 'Ready Meals',
  'Cottage Pie': 'Ready Meals',
  'Fish Fingers': 'Frozen',
  'Frozen Peas': 'Frozen',
  'Ice Cream': 'Frozen',
  'Pizza': 'Frozen',
  'Crisps': 'Snacks',
  'Biscuits': 'Snacks',
  'Chocolate': 'Snacks',
};

/* ---- Donor name normalisation for reporting ----
   Any donor name containing "tesco" (e.g. Tesco Via Fare Share, Tesco Superstore,
   Tesco Express, TESCO) is reported as plain "Tesco". */
export const normaliseDonor = (name: string | null | undefined): string => {
  const n = (name || '').trim();
  if (/tesco/i.test(n)) return 'Tesco';
  return n;
};
export function normaliseDonorRecords<T extends { donor?: string }>(rows: T[]): T[] {
  return (rows || []).map(r => (r && typeof r.donor === 'string' && /tesco/i.test(r.donor)) ? { ...r, donor: 'Tesco' } : r);
}
export const normaliseDonorList = (list: Donor[]): Donor[] => {
  const seen = new Set<string>();
  const out: Donor[] = [];
  for (const d of list || []) {
    const name = normaliseDonor(d.name);
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...d, name });
  }
  return out;
};

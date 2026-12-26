import type { Dept, Pt, Role, ShiftDef, Trait, UpgradeId } from './types';

export const SHIFT_LENGTH = 168;
export const PHASES = [
  { name: 'Morning Open', end: 40, interval: 4.6 },
  { name: 'Lunch Rush', end: 82, interval: 3.1 },
  { name: '5 PM Chaos', end: 138, interval: 2.35 },
  { name: 'Close', end: SHIFT_LENGTH, interval: 6 },
] as const;
export const LAST_ARRIVAL = 148;
export const CART_FLEET = 24;
export const CORRAL_CAP = 13;
export const GOBACK_CAP = 24;
export const GOBACK_OVERFLOW = 15;
export const MARGIN = 0.45;
export const PAID_HOURS = 6;
export const MAX_CREW = 10;
export const START_BANK = 450;

export const ROLES: { id: Role; name: string; short: string; color: string; dark: string; verb: string }[] = [
  { id: 'cashier', name: 'Cashier', short: 'Cashier', color: '#e2492f', dark: '#a52d18', verb: 'Rings up shoppers' },
  { id: 'bagger', name: 'Bagger', short: 'Bagger', color: '#f2b01e', dark: '#8f6200', verb: 'Doubles a register' },
  { id: 'shopper', name: 'In-Store Shopper', short: 'Shopper', color: '#2f86c9', dark: '#1b5a8c', verb: 'Picks online orders' },
  { id: 'stocker', name: 'Stocker / Go-Backs', short: 'Stocker', color: '#2f9a5d', dark: '#1c683c', verb: 'Stocks, sorts, mops' },
  { id: 'carts', name: 'Cart Pusher', short: 'Carts', color: '#ef7a1a', dark: '#a34c05', verb: 'Refills the cart bay' },
];
export const ROLE_BY_ID = Object.fromEntries(ROLES.map((r) => [r.id, r])) as Record<Role, (typeof ROLES)[number]>;

export const DEPTS: Record<Dept, { name: string; color: string; max: number; price: [number, number]; units: string }> = {
  produce: { name: 'Produce', color: '#4c9f3b', max: 44, price: [7, 15], units: 'avocados' },
  bakery: { name: 'Bakery', color: '#cc8430', max: 36, price: [8, 17], units: 'bread' },
  dairy: { name: 'Dairy', color: '#4a90c2', max: 44, price: [8, 16], units: 'milk' },
  frozen: { name: 'Frozen', color: '#36a9c4', max: 38, price: [11, 21], units: 'frozen pizza' },
  dry: { name: 'Dry Goods', color: '#c2503f', max: 60, price: [7, 18], units: 'cereal' },
};
export const DEPT_IDS = Object.keys(DEPTS) as Dept[];

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const col = (x: number, a: number, b: number): Pt[] => range(a, b).map((y) => ({ x, y }));
const row = (y: number, a: number, b: number): Pt[] => range(a, b).map((x) => ({ x, y }));

/** Solid fixture tiles, one entry per 1x1 tile. */
export const FIXTURES: Record<Dept, Pt[]> = {
  produce: [...col(0, 3, 7), ...col(2, 3, 7), ...col(3, 3, 7)],
  bakery: row(0, 1, 6),
  dairy: row(0, 9, 18),
  frozen: [...col(15, 3, 7), ...col(18, 3, 7)],
  dry: [...col(6, 3, 7), ...col(9, 3, 7), ...col(12, 3, 7)],
};
/** Places to stand while grabbing or stocking product. */
export const STANDS: Record<Dept, Pt[]> = {
  produce: [...col(1.5, 3, 7), ...col(4.45, 3, 7)].map((p) => ({ x: p.x, y: p.y + 0.5 })),
  bakery: row(1.5, 1, 6).map((p) => ({ x: p.x + 0.5, y: p.y })),
  dairy: row(1.5, 9, 18).map((p) => ({ x: p.x + 0.5, y: p.y })),
  frozen: [...col(16.5, 3, 7), ...col(17.5, 3, 7), ...col(14.5, 3, 7), ...col(19.4, 3, 7)].map((p) => ({ x: p.x, y: p.y + 0.5 })),
  dry: [...col(7.4, 3, 7), ...col(8.6, 3, 7), ...col(10.4, 3, 7), ...col(11.6, 3, 7), ...col(13.4, 3, 7), ...col(5.5, 3, 7)].map((p) => ({ x: p.x, y: p.y + 0.5 })),
};

export const LANE_X = [6, 8, 10, 12];
export const KIOSKS: { tile: Pt; stand: Pt }[] = [
  { tile: { x: 14, y: 12 }, stand: { x: 15.2, y: 12.5 } },
  { tile: { x: 16, y: 12 }, stand: { x: 15.8, y: 12.7 } },
  { tile: { x: 14, y: 10 }, stand: { x: 15.2, y: 10.5 } },
  { tile: { x: 16, y: 10 }, stand: { x: 15.8, y: 10.8 } },
];
export const STAGING_TILES = col(19, 10, 13);
export const DESK_TILES = row(11, 0, 2);
export const BIN_TILES = row(12, 0, 2);
export const BAY = { x: 0.2, y: 14.1 };
export const CORRALS: Pt[] = [{ x: 4.35, y: 19.5 }, { x: 11.15, y: 19.5 }];
export const PARKING_X = [0.9, 2.65, 6.05, 7.75, 9.45, 12.9, 14.6, 16.3, 18.0];
export const BREAK_SPOTS: Pt[] = [{ x: 21.5, y: 6.3 }, { x: 22.6, y: 6.3 }, { x: 23.5, y: 6.8 }, { x: 23.5, y: 7.8 }, { x: 21.4, y: 5.6 }];
export const AISLES: { n: number; x: number; y: number; dept: Dept }[] = [
  { n: 1, x: 4.5, y: 5.5, dept: 'produce' },
  { n: 2, x: 4.2, y: 1.7, dept: 'bakery' },
  { n: 3, x: 13, y: 1.8, dept: 'dairy' },
  { n: 4, x: 8, y: 5.6, dept: 'dry' },
  { n: 5, x: 11, y: 5.2, dept: 'dry' },
  { n: 6, x: 17, y: 5.6, dept: 'frozen' },
];

export interface Zone { id: string; name: string; x: number; y: number; w: number; h: number; role: Role | 'break'; }
/** Drop targets on the floor. Ordered most specific first. */
export const ZONES: Zone[] = [
  ...LANE_X.map((x, i) => ({ id: `lane${i}`, name: `Register ${i + 1}`, x, y: 9.4, w: 2, h: 4.6, role: 'cashier' as const })),
  { id: 'break', name: 'Break Nook', x: 21, y: 5.6, w: 3.4, h: 3.4, role: 'break' },
  { id: 'staging', name: 'Cold Staging', x: 17, y: 9.4, w: 3, h: 5.4, role: 'shopper' },
  { id: 'service', name: 'Go-Backs Desk', x: 0, y: 10, w: 3.6, h: 3.7, role: 'stocker' },
  { id: 'entrance', name: 'Cart Bay', x: 0, y: 13.7, w: 5.9, h: 1.7, role: 'carts' },
  { id: 'parking', name: 'Parking Lot', x: 0, y: 16, w: 20, h: 7, role: 'carts' },
  { id: 'dock', name: 'Delivery Dock', x: 20.4, y: 0, w: 7.6, h: 5.6, role: 'stocker' },
  { id: 'bakery', name: 'Bakery', x: 0.4, y: 0, w: 7.2, h: 2.4, role: 'stocker' },
  { id: 'dairy', name: 'Dairy', x: 8.4, y: 0, w: 11.4, h: 2.4, role: 'stocker' },
  { id: 'produce', name: 'Produce', x: 0, y: 2.6, w: 5.1, h: 5.8, role: 'stocker' },
  { id: 'dry', name: 'Dry Goods', x: 5.2, y: 2.6, w: 8.7, h: 5.8, role: 'stocker' },
  { id: 'frozen', name: 'Frozen', x: 14, y: 2.6, w: 6, h: 5.8, role: 'stocker' },
];
export const zoneAt = (p: Pt): Zone | null =>
  ZONES.find((z) => p.x >= z.x && p.x < z.x + z.w && p.y >= z.y && p.y < z.y + z.h) ?? null;

export const UPGRADES: { id: UpgradeId; name: string; costs: number[]; desc: string; next: string[] }[] = [
  { id: 'coffee', name: 'Crew Energy Coffee', costs: [90], desc: 'Refills every stamina ring and speeds the whole crew up for 16 seconds. OSHA has questions.', next: ['Brew a round'] },
  { id: 'sco', name: 'Express Self-Checkout', costs: [520, 780], desc: 'Kiosks that ring up small baskets with no cashier. Mostly expected items in the bagging area.', next: ['Install 2 kiosks', 'Install 2 more kiosks'] },
  { id: 'motor', name: 'Motorized Cart Pusher', costs: [420], desc: 'Doubles cart train length and pushes much faster. The horn is decorative.', next: ['Buy the machine'] },
  { id: 'zebra', name: 'Zebra Scanners', costs: [480], desc: 'Online orders get picked twice as fast, and price checks clear themselves.', next: ['Equip the crew'] },
  { id: 'staging', name: 'Bigger Cold Staging', costs: [360, 560], desc: 'More rack slots and 14 extra seconds on every pickup timer, per level.', next: ['Add racks', 'Add even more racks'] },
];
export const COFFEE_COOLDOWN = 25;

export const TRAITS: Trait[] = [
  { name: 'Speed Scanner', desc: '+35% as Cashier', role: 'cashier', mult: 1.35 },
  { name: 'Cart Whisperer', desc: '+35% as Cart Pusher', role: 'carts', mult: 1.35 },
  { name: 'Bag Tetris Champ', desc: '+35% as Bagger', role: 'bagger', mult: 1.35 },
  { name: 'Aisle Ninja', desc: '+35% as In-Store Shopper', role: 'shopper', mult: 1.35 },
  { name: 'Mop Poet', desc: '+35% as Stocker', role: 'stocker', mult: 1.35 },
  { name: 'Caffeine Fiend', desc: 'Coffee lasts twice as long', coffee: 2, all: 1.05 },
  { name: 'Chill Veteran', desc: 'Tires 45% slower, a bit unhurried', drain: 0.55, all: 0.94 },
  { name: 'Overachiever', desc: '+18% at everything, tires fast', all: 1.18, drain: 1.4 },
  { name: 'Night Owl', desc: '+30% after 5 PM', nightOwl: true },
  { name: 'Chatty Charmer', desc: 'Shoppers leave happier', mood: 9, all: 0.97 },
];
export const TRAIT_BY_NAME = Object.fromEntries(TRAITS.map((t) => [t.name, t])) as Record<string, Trait>;

export const STARTERS: { name: string; trait: string; quirk: string; role: Role; speed: number; wage: number }[] = [
  { name: 'Barb Coda', trait: 'Speed Scanner', quirk: 'Has every PLU memorized. Bananas are 4011.', role: 'cashier', speed: 1.1, wage: 17 },
  { name: 'Paige Bagley', trait: 'Bag Tetris Champ', quirk: 'Eggs on top. Always. No exceptions.', role: 'bagger', speed: 1.0, wage: 14 },
  { name: 'Dash Pickett', trait: 'Aisle Ninja', quirk: 'Substitutes with alarming confidence.', role: 'shopper', speed: 1.1, wage: 16 },
  { name: 'Phil Shelves', trait: 'Chill Veteran', quirk: 'Has been "five years from retiring" since 1998.', role: 'stocker', speed: 1.05, wage: 18 },
  { name: 'Carter Wheeler', trait: 'Cart Whisperer', quirk: 'Names every wobbly wheel.', role: 'carts', speed: 1.05, wage: 14 },
];
export const HIRE_NAMES: [string, string][] = [
  ['Olive Pitts', 'Will not say what happened at the old store.'],
  ['Brock O’Lee', 'Puts fresh vegetables at eye level. Every time.'],
  ['Rita Receipts', 'Would you like that with you or in the bag?'],
  ['Doug Knutt', 'On a first-name basis with the bakery case.'],
  ['Basil Thyme', 'Mists the lettuce like it is a spa day.'],
  ['Penny Pincher', 'Can hear a coupon expire.'],
  ['Colby Jacks', 'Strong opinions about shredded versus block.'],
  ['Patty Mellt', 'Naps in the freezer. Claims it is inventory.'],
  ['Herb Gardner', 'Talks to the ferns. The ferns are thriving.'],
  ['Clem N. Tyne', 'Peels one orange a day for morale.'],
  ['Frank Furter', 'Runs the sample tray like a nightclub door.'],
  ['Wanda Aisles', 'Knows where the tahini is. The only one who does.'],
  ['Miles Standish', 'Wears a step counter. Brings it up.'],
  ['Ginger Root', 'Alphabetized the spice rack for fun.'],
  ['Rocky Rhodes', 'Restocks ice cream suspiciously slowly.'],
  ['Chip Dipson', 'Snack aisle specialist. Self-appointed.'],
  ['Sue Flay', 'Deflates if you slam a door.'],
  ['Tim Burr', 'Announces every pallet he drops. Loudly.'],
];

export const CUSTOMER_KINDS = [
  { kind: 'Weeknight Regular', patience: 1, items: [3, 6], speed: 1 },
  { kind: 'Dad on a Mission', patience: 0.85, items: [2, 4], speed: 1.2 },
  { kind: 'Coupon Strategist', patience: 1.25, items: [5, 8], speed: 0.9 },
  { kind: 'Gym Bro (Eggs Only)', patience: 0.9, items: [2, 5], speed: 1.15 },
  { kind: 'Grandma With Exact Change', patience: 1.4, items: [4, 6], speed: 0.8 },
  { kind: 'Meal Prep Visionary', patience: 1, items: [5, 9], speed: 1 },
  { kind: 'Person Who Shopped Hungry', patience: 0.95, items: [6, 9], speed: 1.05 },
] as const;

export const LINES = {
  browse: ['Ooh, a sale!', 'Is this ripe?', 'I came for one thing', 'Do I need this? Yes.', 'Organic, or regular?', 'What was on the list…', 'Free samples?', 'Unit price. Hmm.', 'Bananas: acquired', 'My cart squeaks'],
  noCart: ['No carts?!', 'I have two arms!', 'Where are the carts?', 'I’ll juggle it, I guess'],
  line: ['Any day now…', 'Open another lane!', 'My ice cream…', 'Reading the gum labels', 'I picked the slow line', 'I aged in this line'],
  storm: ['I’m going to the other store!', 'Unbelievable!', 'Keep your groceries!', 'One star. ONE.'],
  happy: ['That was fast!', 'Love this place', 'Best bagger in town', 'See you tomorrow!', 'Eggs on top! Bless you'],
  slip: ['WHOA!', 'Is that milk?!', 'My good shoes!'],
  greet: ['Hi, boss!', 'Oh! A manager who smiles', 'You made my day', 'Finally, some service!'],
  sco: ['Unexpected item?!', 'It’s IN the bag!', 'Please wait for help…', 'Beep. Nailed it.'],
  crewIdle: ['Facing the shelves', 'If there’s time to lean…', 'Living the dream', 'Is it break yet?'],
  crewTired: ['My feet have feet', 'Need… coffee…', 'I can hear colors'],
};

export const MUZAK_PA = [
  'Attention shoppers: the avocado you are squeezing can feel that.',
  'Would the owner of a tan sedan please… actually, never mind. It rolled.',
  'Today’s special: bread. It’s good bread. Come look at it.',
  'Reminder: the “10 items or fewer” sign is not a dare.',
  'Lost child at Customer Service. He says he is winning.',
  'Rotisserie chickens are ready. Please form a line, not a mob.',
  'We have opened a new bag of ice. Celebrate responsibly.',
  'Shoppers, please stop racing the carts. Unless you are winning.',
  'The lobster tank would like everyone to stop pointing.',
  'Free samples in Produce. One each, Gary. We see you, Gary.',
];

export const SHIFTS: ShiftDef[] = [
  { name: 'Soft Opening', blurb: 'A gentle first day. By grocery standards.', demand: {}, rate: 1 },
  { name: 'Double Coupon Tuesday', blurb: 'Big baskets, bigger binders of coupons.', demand: { dry: 1.7 }, rate: 1.14 },
  { name: 'Snow In The Forecast', blurb: 'One flake predicted. Everyone needs bread and milk.', demand: { bakery: 2.2, dairy: 2.2 }, rate: 1.26 },
  { name: 'Big Game Sunday', blurb: 'Chips, dips and frozen wings, all at once.', demand: { frozen: 2, dry: 1.6 }, rate: 1.38 },
  { name: 'Farmers Market Envy', blurb: 'Everyone suddenly wants kale.', demand: { produce: 2.4 }, rate: 1.48 },
  { name: 'Day Before Thanksgiving', blurb: 'May the yams be with you.', demand: { produce: 1.6, bakery: 1.6, frozen: 1.6 }, rate: 1.65 },
];
export const shiftDef = (n: number): ShiftDef => {
  if (n <= SHIFTS.length) return SHIFTS[n - 1];
  const base = SHIFTS[(n - 1) % SHIFTS.length];
  return { ...base, name: `${base.name} ${'II III IV V VI VII VIII IX X'.split(' ')[Math.min(8, Math.floor((n - 1) / SHIFTS.length) - 1)]}`, rate: Math.min(2.6, 1.65 + (n - SHIFTS.length) * 0.09) };
};

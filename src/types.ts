export type Role = 'cashier' | 'bagger' | 'shopper' | 'stocker' | 'carts';
export type Dept = 'produce' | 'bakery' | 'dairy' | 'frozen' | 'dry';
export type Phase = 0 | 1 | 2 | 3;
export type UpgradeId = 'sco' | 'motor' | 'zebra' | 'staging' | 'coffee';
export type EventType = 'spill' | 'price' | 'rush' | 'truck' | 'surge' | 'corral' | 'dm';
export type Sound =
  | 'pa' | 'beep' | 'chaching' | 'splash' | 'mop' | 'carts' | 'alert' | 'shiftStart' | 'shiftEnd'
  | 'fanfare' | 'click' | 'ready' | 'bad' | 'pop' | 'truck' | 'honk' | 'levelup';

export interface Pt { x: number; y: number }

export interface Look {
  skin: string; hair: string; hairStyle: number; shirt: string; pants: string; hat: string | null;
}

export interface Bubble { text: string; t: number; tone: 'talk' | 'think' | 'mad' }

export interface Walker extends Pt {
  path: Pt[];
  /** smoothed heading in tile space */
  hx: number; hy: number;
  walk: number;
  moving: boolean;
  bubble: Bubble | null;
}

export type CustomerState =
  | 'drive' | 'enter' | 'cart' | 'walk' | 'pick' | 'toLane' | 'queue' | 'kiosk' | 'leave' | 'toCar' | 'gone';

export interface Customer extends Walker {
  id: number;
  kind: string;
  look: Look;
  state: CustomerState;
  list: Dept[];
  basket: { dept: Dept; price: number }[];
  hasCart: boolean;
  mood: number;
  patience: number;
  speed: number;
  timer: number;
  wait: number;
  lane: number; // 0..3 register, 4 = self checkout, -1 none
  scanned: number;
  slot: number; // parking slot or -1
  corral: number;
  greeted: boolean;
  angry: boolean;
  slip: number;
  lazy: boolean;
}

export type Job =
  | { k: 'post'; lane: number }
  | { k: 'spill'; id: number }
  | { k: 'restock'; dept: Dept; stage: 'fetch' | 'stock'; amount: number }
  | { k: 'gobacks'; stage: 'load' | 'return'; items: Dept[] }
  | { k: 'pallet'; id: number; stage: 'load' | 'stock'; dept: Dept }
  | { k: 'carts'; stage: 'collect' | 'push'; source: number; count: number }
  | { k: 'order'; id: number; stage: 'pick' | 'stage' }
  | { k: 'break' };

export interface Trait {
  name: string; desc: string; role?: Role; mult?: number; all?: number; drain?: number; mood?: number; nightOwl?: boolean; coffee?: number;
}

export interface Crew extends Walker {
  id: number;
  name: string;
  trait: string;
  quirk: string;
  look: Look;
  role: Role;
  focus: string | null;
  speed: number;
  stamina: number;
  level: number;
  xp: number;
  wage: number;
  job: Job | null;
  dispatched: boolean;
  timer: number;
  working: boolean;
  status: string;
}

export interface Candidate {
  name: string; trait: string; quirk: string; look: Look; speed: number; wage: number; level: number; fee: number;
}

export interface Lane { id: number; lx: number; queue: number[]; cashier: number | null; bagger: number | null; checkId: number | null; flash: number; }
export interface Kiosk extends Pt { customer: number | null; stand: Pt; }
export interface Car { slot: number; color: string; phase: 'in' | 'parked' | 'out'; t: number; owner: number; }
export interface Spill extends Pt { id: number; kind: 'milk' | 'pickle' | 'sauce' | 'soda'; aisle: number; clean: number; crew: number | null; }
export interface Pallet extends Pt { id: number; units: number; crew: number | null; }

export interface Order {
  id: number; customer: string; items: Dept[]; picked: number; timeLeft: number; total: number; value: number;
  state: 'open' | 'staged' | 'done'; crew: number | null; late: boolean; stagedFor: number;
}

export interface GameEvent extends Pt {
  id: number; type: EventType; title: string; text: string; age: number; ttl: number; acted: boolean; ref: number;
}

export interface Inspector extends Walker { stage: number; timer: number; checks: { label: string; ok: boolean }[]; schmoozed: boolean; leaving: boolean; }

export interface Popup extends Pt { text: string; color: string; t: number; big: boolean; }
export interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; color: string; size: number; }

export interface LogEntry { id: number; clock: string; text: string; tone: 'info' | 'good' | 'bad'; }

export interface Stats {
  revenue: number; gross: number; wages: number; bonus: number; dmBonus: number;
  served: number; stormed: number; spillsMopped: number; spillsTotal: number;
  onTime: number; late: number; onlineRevenue: number; cartsReturned: number; goBacksCleared: number; priceChecks: number;
  waitSum: number; waitCount: number; dm: 'none' | 'pass' | 'fail'; dmScore: number;
}

export interface ShiftReport {
  shift: number; shiftName: string; stats: Stats; profit: number; satisfaction: number; avgWait: number; onTimePct: number;
  goal: number; stars: number; newBest: boolean; best: number; verdict: string;
}

export interface ShiftDef { name: string; blurb: string; demand: Partial<Record<Dept, number>>; rate: number; }

export interface MidShift { time: number; stats: Stats; stock: Record<Dept, number>; satisfaction: number; goBacks: Dept[]; bay: number; }

export interface RunState {
  shift: number; bank: number; crew: Pick<Crew, 'name' | 'trait' | 'quirk' | 'look' | 'role' | 'speed' | 'stamina' | 'level' | 'xp' | 'wage'>[];
  upgrades: Record<UpgradeId, number>; mid: MidShift | null;
}

export interface SaveData { best: number; highest: number; run: RunState | null; muted: boolean; music: boolean; }

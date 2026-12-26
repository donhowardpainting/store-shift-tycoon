import { UPGRADES, shiftDef } from '../config';
import { dollars, money, type Simulation } from '../simulation';
import { Icon } from './Icon';
import { UpgradePanel } from './Panels';

const Row = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => <div className={`rrow ${strong ? 'strong' : ''}`}><dt>{k}</dt><i /><dd>{v}</dd></div>;

export function ShiftReport({ sim, onBuy, onNext }: { sim: Simulation; onBuy: (id: (typeof UPGRADES)[number]['id']) => void; onNext: () => void }) {
  const r = sim.report;
  if (!r) return null;
  const s = r.stats;
  const next = shiftDef(r.shift + 1);
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="End of shift report">
      <div className="report">
        <section className="receipt">
          <header>
            <h2>Shift {r.shift} Report</h2>
            <p>{r.shiftName}</p>
          </header>
          <div className="stars" role="img" aria-label={`${r.stars} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= r.stars ? 'lit' : ''} style={{ animationDelay: `${0.15 + n * 0.16}s` }}><Icon name="star" size={38} width={1.4} fill="currentColor" /></span>)}
          </div>
          <p className="verdict">{r.verdict}</p>
          <dl>
            <Row k={`Revenue (goal ${dollars(r.goal)})`} v={money(s.revenue)} strong />
            <Row k="Cost of goods" v={money(-(s.revenue - s.gross))} />
            <Row k="Crew wages" v={money(-s.wages)} />
            <Row k="Dock and lot bonuses" v={money(s.bonus)} />
            <Row k={`DM walk ${s.dm === 'none' ? '' : `(${s.dmScore}/6)`}`} v={s.dm === 'pass' ? money(s.dmBonus) : s.dm === 'fail' ? '“Hmm.”' : 'No visit'} />
            <Row k="Shift profit" v={money(r.profit)} strong />
          </dl>
          <dl>
            <Row k="Satisfaction" v={`${Math.round(r.satisfaction)}%`} />
            <Row k="Average line wait" v={`${r.avgWait.toFixed(1)} sec`} />
            <Row k="Shoppers served" v={String(s.served)} />
            <Row k="Stormed out" v={String(s.stormed)} />
            <Row k="Online orders on time" v={`${s.onTime} of ${s.onTime + s.late}`} />
            <Row k="Spills mopped" v={`${s.spillsMopped} of ${s.spillsTotal}`} />
            <Row k="Carts brought in" v={String(s.cartsReturned)} />
            <Row k="Go-backs reshelved" v={String(s.goBacksCleared)} />
          </dl>
          <p className={`best ${r.newBest ? 'new' : ''}`}>{r.newBest ? `New best shift: ${money(r.best)}` : `Best shift: ${money(r.best)}`}</p>
          <div className="barcode" aria-hidden="true" />
        </section>
        <section className="shop">
          <header><h2>Spend it before corporate does</h2><p><b>{dollars(sim.bank)}</b> in the safe</p></header>
          <div className="shop-list"><UpgradePanel sim={sim} onBuy={onBuy} shopOnly /></div>
          <div className="nextup">
            <p><b>Tomorrow: {next.name}</b>{next.blurb}</p>
            <button className="big" onClick={onNext}>Start Next Shift</button>
          </div>
        </section>
      </div>
    </div>
  );
}

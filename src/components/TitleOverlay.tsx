import { useState } from 'react';
import { dollars } from '../simulation';
import type { SaveData } from '../types';
import { Icon } from './Icon';

export const BADGE = 'Built with Claude Opus 5.6 Medium';

export function TitleOverlay({ save, onNew, onContinue }: { save: SaveData; onNew: () => void; onContinue: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const run = save.run;
  return (
    <div className="title-wrap">
      <main className="title-card">
        <div className="awning" aria-hidden="true" />
        <div className="title-body">
          <h1><span>Store Shift</span> Tycoon</h1>
          <p className="tagline">Eighteen aisles of problems. Six aisles of store. You’re the manager.</p>
          {run ? (
            <div className="cta">
              <button className="big" onClick={onContinue}>Continue Shift {run.shift}<small>{run.mid ? 'Mid-shift' : 'Doors opening'}, {dollars(run.bank)} in the safe</small></button>
              {confirm
                ? <div className="confirm"><span>This erases your saved run.</span><button onClick={onNew}>Start over</button><button onClick={() => setConfirm(false)}>Keep it</button></div>
                : <button className="ghost" onClick={() => setConfirm(true)}>New Career</button>}
            </div>
          ) : (
            <div className="cta"><button className="big" onClick={onNew}>Start Shift 1</button></div>
          )}
          <ul className="howto">
            <li><span style={{ background: '#2f86c9' }}><Icon name="crew" size={19} /></span><p><b>Move your crew.</b> Tap someone, then press <kbd>1</kbd> to <kbd>5</kbd>, or drag them straight onto the floor.</p></li>
            <li><span style={{ background: '#e2492f' }}><Icon name="pa" size={19} /></span><p><b>Answer the PA.</b> Tap spills, price checks and stray carts before shoppers lose patience.</p></li>
            <li><span style={{ background: '#2f9a5d' }}><Icon name="star" size={19} /></span><p><b>Survive to close.</b> Earn cash, hire help, buy upgrades and chase five stars.</p></li>
          </ul>
          {save.best > 0 && <p className="records"><span>Best shift <b>{dollars(save.best)}</b></span><span>Highest shift <b>{save.highest}</b></span></p>}
        </div>
      </main>
    </div>
  );
}

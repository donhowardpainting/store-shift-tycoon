import { ICONS, type IconName } from '../icons';

export function Icon({ name, size = 18, width = 2.2, fill = 'none' }: { name: IconName; size?: number; width?: number; fill?: string }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

import { ServiceIconId } from '../types';
import {
  ScissorsIcon,
  RazorIcon,
  BeardIcon,
  ComboIcon,
  PaintIcon,
  DropletIcon,
  EyebrowIcon,
  BoltIcon,
} from './icons';

interface ServiceIconProps {
  iconId: ServiceIconId;
  className?: string;
}

export default function ServiceIcon({ iconId, className = "w-6 h-6" }: ServiceIconProps) {
  switch (iconId) {
    case 'scissors':
      return <ScissorsIcon className={className} />;
    case 'razor':
      return <RazorIcon className={className} />;
    case 'beard':
      return <BeardIcon className={className} />;
    case 'combo':
      return <ComboIcon className={className} />;
    case 'paint':
      return <PaintIcon className={className} />;
    case 'droplet':
      return <DropletIcon className={className} />;
    case 'eyebrow':
      return <EyebrowIcon className={className} />;
    case 'bolt':
      return <BoltIcon className={className} />;
    default:
      return <ScissorsIcon className={className} />;
  }
}

import yes from '@/assets/prediction/yes.png.asset.json';
import no from '@/assets/prediction/no.png.asset.json';

export function PredictionIcon({ side }: { side: 'yes' | 'no' }) {
  return <img src={side === 'yes' ? yes.url : no.url} alt="" width={22} height={22} className="prediction-icon size-[22px] shrink-0 object-contain" />;
}
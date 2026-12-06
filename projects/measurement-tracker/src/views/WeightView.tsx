import { SeriesPanel } from '../components/SeriesPanel';

export function WeightView() {
  return (
    <div className="mx-auto max-w-2xl">
      <SeriesPanel
        series="weight"
        title="Weight"
        hint="Same time of day, same scale, ideally first thing in the morning."
      />
    </div>
  );
}

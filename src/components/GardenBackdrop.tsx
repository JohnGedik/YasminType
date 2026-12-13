export function GardenBackdrop({ mastered, practicing }: { mastered: number; practicing: boolean }) {
  return (
    <div className="garden-backdrop" data-season={mastered >= 8 ? "lush" : mastered >= 3 ? "growing" : "seedling"} data-practicing={practicing || undefined} aria-hidden="true">
      <div className="garden-sunlight" />
      <div className="scenery-cloud cloud-one" /><div className="scenery-cloud cloud-two" />
      <div className="scenery-hill hill-one" /><div className="scenery-hill hill-two" />
      {Array.from({ length: 6 }, (_, index) => <i className="scenery-petal" key={index} style={{ left: `${index % 2 ? 93 : 3}%`, top: `${12 + index * 13}%`, animationDelay: `${index * -3}s` }} />)}
    </div>
  );
}

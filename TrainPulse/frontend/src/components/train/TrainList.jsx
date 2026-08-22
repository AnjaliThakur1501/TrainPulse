import TrainCard from './TrainCard';

export default function TrainList({ trains }) {
  if (!trains || trains.length === 0) {
    return (
      <div className="no-results">
        <div className="no-results-icon">🚂</div>
        <h3>No Trains Found</h3>
        <p>We couldn't find any trains for this route. Please try different stations or dates.</p>
      </div>
    );
  }

  return (
    <div className="train-list">
      {trains.map((train) => (
        <TrainCard key={train.id} train={train} />
      ))}
    </div>
  );
}

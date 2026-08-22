import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchTrains, getAllStations } from '../services/trainService';
import TrainList from '../components/train/TrainList';

export default function TrainSelection() {
  const [searchParams] = useSearchParams();
  const fromCode = searchParams.get('from') || '';
  const toCode = searchParams.get('to') || '';
  const date = searchParams.get('date') || '';

  const [trains, setTrains] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [trainsData, stationsData] = await Promise.all([
          searchTrains(fromCode, toCode, date),
          getAllStations()
        ]);
        setTrains(trainsData);
        setStations(stationsData);
      } catch (err) {
        console.error('Error fetching search trains selection:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [fromCode, toCode, date]);

  const fromStation = stations.find(s => s.code === fromCode);
  const toStation = stations.find(s => s.code === toCode);

  const formattedDate = date
    ? new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  if (loading) {
    return (
      <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>
        <div style={{ fontSize: '2rem' }}>🔄 Querying matching train schedules...</div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="container">
          <div>
            <h2>
              {fromStation?.name || fromCode} → {toStation?.name || toCode}
            </h2>
            <p>{formattedDate}</p>
          </div>
          <div className="breadcrumbs">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/search">Search</Link>
            <span>/</span>
            <span>Results</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        <Link to="/search" className="back-link">
          ← Back to Search
        </Link>

        <div className="results-header">
          <h3>Available Trains</h3>
          <span className="results-count">{trains.length} train{trains.length !== 1 ? 's' : ''} found</span>
        </div>

        <TrainList trains={trains} />
      </div>
    </>
  );
}

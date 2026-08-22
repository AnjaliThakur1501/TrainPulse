import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchStations } from '../../services/trainService';

export default function SearchBar({ initialFrom, initialTo, initialDate }) {
  const navigate = useNavigate();
  const [from, setFrom] = useState(initialFrom || '');
  const [to, setTo] = useState(initialTo || '');
  const [fromCode, setFromCode] = useState('');
  const [toCode, setToCode] = useState('');
  const [date, setDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  const [fromResults, setFromResults] = useState([]);
  const [toResults, setToResults] = useState([]);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const fromRef = useRef(null);
  const toRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (fromRef.current && !fromRef.current.contains(e.target)) setShowFromDropdown(false);
      if (toRef.current && !toRef.current.contains(e.target)) setShowToDropdown(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleFromChange = (val) => {
    setFrom(val);
    setFromCode('');
    const results = searchStations(val);
    setFromResults(results);
    setShowFromDropdown(results.length > 0);
  };

  const handleToChange = (val) => {
    setTo(val);
    setToCode('');
    const results = searchStations(val);
    setToResults(results);
    setShowToDropdown(results.length > 0);
  };

  const selectFrom = (station) => {
    setFrom(`${station.name} (${station.code})`);
    setFromCode(station.code);
    setShowFromDropdown(false);
  };

  const selectTo = (station) => {
    setTo(`${station.name} (${station.code})`);
    setToCode(station.code);
    setShowToDropdown(false);
  };

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
    const tmpCode = fromCode;
    setFromCode(toCode);
    setToCode(tmpCode);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!fromCode || !toCode) {
      alert('Please select both From and To stations from the dropdown.');
      return;
    }
    navigate(`/trains?from=${fromCode}&to=${toCode}&date=${date}`);
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <form className="search-form" onSubmit={handleSearch}>
      <div className="form-group form-group-wrapper" ref={fromRef}>
        <label className="form-label">From Station</label>
        <input
          type="text"
          className="form-input"
          placeholder="Enter city or station..."
          value={from}
          onChange={(e) => handleFromChange(e.target.value)}
          onFocus={() => from && fromResults.length > 0 && setShowFromDropdown(true)}
          autoComplete="off"
        />
        {showFromDropdown && (
          <div className="station-dropdown">
            {fromResults.map((s) => (
              <div key={s.code} className="station-dropdown-item" onClick={() => selectFrom(s)}>
                <span className="station-code">{s.code}</span>
                <span className="station-name">{s.name}</span>
                <span className="station-city">{s.city}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <button type="button" className="swap-btn" onClick={handleSwap} title="Swap stations">
        ⇄
      </button>

      <div className="form-group form-group-wrapper" ref={toRef}>
        <label className="form-label">To Station</label>
        <input
          type="text"
          className="form-input"
          placeholder="Enter city or station..."
          value={to}
          onChange={(e) => handleToChange(e.target.value)}
          onFocus={() => to && toResults.length > 0 && setShowToDropdown(true)}
          autoComplete="off"
        />
        {showToDropdown && (
          <div className="station-dropdown">
            {toResults.map((s) => (
              <div key={s.code} className="station-dropdown-item" onClick={() => selectTo(s)}>
                <span className="station-code">{s.code}</span>
                <span className="station-name">{s.name}</span>
                <span className="station-city">{s.city}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="form-group">
        <label className="form-label">Journey Date</label>
        <input
          type="date"
          className="form-input"
          value={date}
          min={today}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-accent btn-lg" style={{ marginTop: '18px' }}>
        🔍 Search
      </button>
    </form>
  );
}

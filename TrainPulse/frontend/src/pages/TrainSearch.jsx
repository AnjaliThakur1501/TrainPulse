import SearchBar from '../components/common/SearchBar';

const statesData = [
  { id: 1, name: "Andhra Pradesh", capital: "Amaravati", station: "Vijayawada Junction", code: "BZA" },
  { id: 2, name: "Arunachal Pradesh", capital: "Itanagar", station: "Naharlagun", code: "NHLN" },
  { id: 3, name: "Assam", capital: "Dispur", station: "Guwahati", code: "GHY" },
  { id: 4, name: "Bihar", capital: "Patna", station: "Patna Junction", code: "PNBE" },
  { id: 5, name: "Chhattisgarh", capital: "Raipur", station: "Raipur Junction", code: "R" },
  { id: 6, name: "Goa", capital: "Panaji", station: "Madgaon Junction", code: "MAO" },
  { id: 7, name: "Gujarat", capital: "Gandhinagar", station: "Gandhinagar Capital", code: "GNC" },
  { id: 8, name: "Haryana", capital: "Chandigarh*", station: "Chandigarh", code: "CDG" },
  { id: 9, name: "Himachal Pradesh", capital: "Shimla", station: "Shimla", code: "SML" },
  { id: 10, name: "Jharkhand", capital: "Ranchi", station: "Ranchi Junction", code: "RNC" },
  { id: 11, name: "Karnataka", capital: "Bengaluru", station: "KSR Bengaluru City", code: "SBC" },
  { id: 12, name: "Kerala", capital: "Thiruvananthapuram", station: "Thiruvananthapuram Central", code: "TVC" },
  { id: 13, name: "Madhya Pradesh", capital: "Bhopal", station: "Bhopal Junction", code: "BPL" },
  { id: 14, name: "Maharashtra", capital: "Mumbai", station: "Chhatrapati Shivaji Terminus", code: "CSMT" },
  { id: 15, name: "Manipur", capital: "Imphal", station: "No railway station in Imphal", code: "—" },
  { id: 16, name: "Meghalaya", capital: "Shillong", station: "No railway station in Shillong", code: "—" },
  { id: 17, name: "Mizoram", capital: "Aizawl", station: "Sairang", code: "Sairang" },
  { id: 18, name: "Nagaland", capital: "Kohima", station: "Dimapur", code: "DMV" },
  { id: 19, name: "Odisha", capital: "Bhubaneswar", station: "Bhubaneswar", code: "BBS" },
  { id: 20, name: "Punjab", capital: "Chandigarh*", station: "Chandigarh", code: "CDG" },
  { id: 21, name: "Rajasthan", capital: "Jaipur", station: "Jaipur Junction", code: "JP" },
  { id: 22, name: "Sikkim", capital: "Gangtok", station: "No railway station in Gangtok", code: "—" },
  { id: 23, name: "Tamil Nadu", capital: "Chennai", station: "Chennai Central", code: "MAS" },
  { id: 24, name: "Telangana", capital: "Hyderabad", station: "Hyderabad Deccan (Nampally)", code: "HYB" },
  { id: 25, name: "Tripura", capital: "Agartala", station: "Agartala", code: "AGTL" },
  { id: 26, name: "Uttar Pradesh", capital: "Lucknow", station: "Lucknow Charbagh", code: "LKO" },
  { id: 27, name: "Uttarakhand", capital: "Dehradun", station: "Dehradun", code: "DDN" },
  { id: 28, name: "West Bengal", capital: "Kolkata", station: "Howrah Junction", code: "HWH" }
];

const utData = [
  { id: 1, name: "Andaman & Nicobar Islands", capital: "Port Blair", station: "No railway station", code: "—" },
  { id: 2, name: "Chandigarh", capital: "Chandigarh", station: "Chandigarh", code: "CDG" },
  { id: 3, name: "Dadra & Nagar Haveli and Daman & Diu", capital: "Daman", station: "Vapi*", code: "VAPI" },
  { id: 4, name: "Delhi", capital: "New Delhi", station: "New Delhi", code: "NDLS" },
  { id: 5, name: "Jammu & Kashmir", capital: "Srinagar", station: "Srinagar", code: "SINA" },
  { id: 6, name: "Ladakh", capital: "Leh", station: "No railway station", code: "—" },
  { id: 7, name: "Lakshadweep", capital: "Kavaratti", station: "No railway station", code: "—" },
  { id: 8, name: "Puducherry", capital: "Puducherry", station: "Puducherry", code: "PDY" }
];

export default function TrainSearch() {
  return (
    <>
      <div className="page-header">
        <div className="container">
          <div>
            <h2>🔍 Search Trains</h2>
            <p>Find trains between any two stations across India</p>
          </div>
          <div className="breadcrumbs">
            <a href="/">Home</a>
            <span>/</span>
            <span>Search</span>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 'var(--space-xl)', paddingBottom: 'var(--space-3xl)' }}>
        <div className="search-section" style={{ margin: '0 auto' }}>
          <div className="search-section-title">
            🚉 Enter Journey Details
          </div>
          <SearchBar />
        </div>

        {/* Popular Routes */}
        <div style={{ marginTop: 'var(--space-2xl)' }}>
          <div className="section-title" style={{ textAlign: 'left', marginBottom: 'var(--space-lg)' }}>
            <h3>Popular Routes</h3>
            <p>Frequently searched train routes</p>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-md)'
          }}>
            {[
              { from: 'New Delhi', to: 'Mumbai', fromCode: 'NDLS', toCode: 'BCT', trains: 42 },
              { from: 'New Delhi', to: 'Kolkata', fromCode: 'NDLS', toCode: 'HWH', trains: 38 },
              { from: 'New Delhi', to: 'Chennai', fromCode: 'NDLS', toCode: 'MAS', trains: 16 },
              { from: 'New Delhi', to: 'Bengaluru', fromCode: 'NDLS', toCode: 'SBC', trains: 12 },
              { from: 'Mumbai', to: 'Pune', fromCode: 'BCT', toCode: 'PUNE', trains: 56 },
              { from: 'New Delhi', to: 'Patna', fromCode: 'NDLS', toCode: 'PNBE', trains: 22 },
            ].map((route, i) => (
              <a
                key={i}
                href={`/trains?from=${route.fromCode}&to=${route.toCode}&date=${new Date().toISOString().split('T')[0]}`}
                className="feature-card animate-in"
                style={{ textAlign: 'left', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ marginBottom: '4px' }}>{route.from} → {route.to}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {route.trains} trains available
                    </p>
                  </div>
                  <span style={{
                    fontSize: '1.5rem',
                    color: 'var(--gray-400)'
                  }}>→</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Station Directory Header */}
        <div style={{ marginTop: 'var(--space-3xl)', borderTop: '2px solid var(--gray-200)', paddingTop: 'var(--space-2xl)' }}>
          <div className="section-title" style={{ textAlign: 'left', marginBottom: 'var(--space-lg)' }}>
            <h3>📂 State & UT Station Directory</h3>
            <p>Official list of State and Union Territory capitals with their main railway stations and operational codes.</p>
          </div>

          {/* States Table */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', marginBottom: 'var(--space-2xl)' }}>
            <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--gray-200)', backgroundColor: 'var(--gray-50)' }}>
              <h4 style={{ fontWeight: '700', color: 'var(--primary)' }}>🇮🇳 State Capitals & Railway Stations</h4>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--font-size-sm)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--gray-100)', borderBottom: '1px solid var(--gray-200)' }}>
                    <th style={{ padding: '12px 16px', fontWeight: '600', width: '50px' }}>#</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>State</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Capital</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Main Railway Station</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600', width: '100px' }}>Code</th>
                  </tr>
                </thead>
                <tbody>
                  {statesData.map((row) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{row.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: '600' }}>{row.name}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{row.capital}</td>
                      <td style={{ padding: '12px 16px', fontWeight: '500' }}>{row.station}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {row.code !== '—' ? (
                          <span style={{ fontWeight: '700', color: 'var(--primary)', background: '#eef2ff', padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                            {row.code}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* UTs Table */}
          <div style={{ background: 'var(--white)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--gray-200)', backgroundColor: 'var(--gray-50)' }}>
              <h4 style={{ fontWeight: '700', color: 'var(--primary)' }}>🏰 Union Territories Capitals & Railway Stations</h4>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 'var(--font-size-sm)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--gray-100)', borderBottom: '1px solid var(--gray-200)' }}>
                    <th style={{ padding: '12px 16px', fontWeight: '600', width: '50px' }}>#</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Union Territory</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Capital</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Main Railway Station</th>
                    <th style={{ padding: '12px 16px', fontWeight: '600', width: '100px' }}>Code</th>
                  </tr>
                </thead>
                <tbody>
                  {utData.map((row) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid var(--gray-200)' }}>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{row.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: '600' }}>{row.name}</td>
                      <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{row.capital}</td>
                      <td style={{ padding: '12px 16px', fontWeight: '500' }}>{row.station}</td>
                      <td style={{ padding: '12px 16px' }}>
                        {row.code !== '—' ? (
                          <span style={{ fontWeight: '700', color: 'var(--primary)', background: '#eef2ff', padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                            {row.code}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}


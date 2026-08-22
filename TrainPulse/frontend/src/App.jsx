import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/common/Navbar';
import Home from './pages/Home';
import TrainSearch from './pages/TrainSearch';
import TrainSelection from './pages/TrainSelection';
import TrainDetailsPage from './pages/TrainDetails';
import Dashboard from './pages/Dashboard';
import Simulation from './pages/Simulation';
import Admin from './pages/Admin';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<TrainSearch />} />
          <Route path="/trains" element={<TrainSelection />} />
          <Route path="/train/:id" element={<TrainDetailsPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

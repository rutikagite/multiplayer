import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { LobbyPage } from './pages/LobbyPage';
import { RacePage } from './pages/RacePage';
import { ResultsPage } from './pages/ResultsPage';
import { useGameStore } from './store/gameStore';

function App() {
  const { isConnected, connectToSignaling, disconnectFromSignaling } = useGameStore();

  useEffect(() => {
    connectToSignaling();
    return () => {
      disconnectFromSignaling();
    };
  }, [connectToSignaling, disconnectFromSignaling]);

  return (
    <Router>
      <div className="app-container">
        {!isConnected && (
          <div className="connection-overlay">
            <div className="spinner"></div>
            <p>Connecting to servers...</p>
          </div>
        )}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lobby" element={<LobbyPage />} />
          <Route path="/race" element={<RacePage />} />
          <Route path="/results" element={<ResultsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

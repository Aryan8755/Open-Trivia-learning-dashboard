import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import QuizSetup from './pages/QuizSetup';
import QuizPage from './pages/QuizPage';
import Results from './pages/Results';
import QuizHistory from './pages/QuizHistory';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="setup" element={<QuizSetup />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="results" element={<Results />} />
        <Route path="history" element={<QuizHistory />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

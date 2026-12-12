import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from '../components/layout/Layout.jsx';

const Home = lazy(() => import('../pages/Home.jsx'));
const Games = lazy(() => import('../pages/Games.jsx'));
const GamePage = lazy(() => import('../pages/GamePage.jsx'));
const Leaderboard = lazy(() => import('../pages/Leaderboard.jsx'));
const Achievements = lazy(() => import('../pages/Achievements.jsx'));
const Profile = lazy(() => import('../pages/Profile.jsx'));
const Settings = lazy(() => import('../pages/Settings.jsx'));
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/games" element={<Games />} />
        {['brain', 'memory', 'fun'].map((id) => (
          <Route key={id} path={`/games/${id}`} element={<Games category={id} />} />
        ))}
        <Route path="/game/:gameId" element={<GamePage />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

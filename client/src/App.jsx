import { Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import BusinessPage from "./pages/BusinessPage";
import BusinessRegisterPage from "./pages/BusinessRegisterPage";
import DashboardPage from "./pages/DashboardPage";
import HistoryPage from "./pages/HistoryPage";
import HomePage from "./pages/HomePage";
import JoinQueuePage from "./pages/JoinQueuePage";
import LoginPage from "./pages/LoginPage";
import TrackQueuePage from "./pages/TrackQueuePage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/register-business" element={<BusinessRegisterPage />} />
        <Route path="/business/:slug" element={<BusinessPage />} />
        <Route path="/business/:slug/join/:serviceId?" element={<JoinQueuePage />} />
        <Route path="/track/:tokenId" element={<TrackQueuePage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

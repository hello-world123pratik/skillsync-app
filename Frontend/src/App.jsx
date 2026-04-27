import { lazy, Suspense, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthContext } from "./context/AuthContext.jsx";
import { SocketProvider } from "./context/SocketContext.jsx";
import { NotificationProvider } from "./context/NotificationContext.jsx";
import AppShell from "./components/layout/AppShell.jsx";
import PageLoader from "./components/ui/PageLoader.jsx";

const HomePage    = lazy(() => import("./pages/HomePage.jsx"));
const Login       = lazy(() => import("./pages/Login.jsx"));
const Register    = lazy(() => import("./pages/Register.jsx"));
const Onboarding  = lazy(() => import("./pages/Onboarding.jsx"));
const Dashboard   = lazy(() => import("./pages/Dashboard.jsx"));
const GroupChatPage   = lazy(() => import("./pages/GroupChatPage.jsx"));
const AllMyGroupsPage = lazy(() => import("./pages/AllMyGroupsPage.jsx"));
const MyGroupsPage    = lazy(() => import("./pages/MyGroupsPage.jsx"));
const GroupCreatePage = lazy(() => import("./pages/GroupCreatePage.jsx"));
const CalendarPage    = lazy(() => import("./pages/CalendarPage.jsx"));
const UserProfilePage = lazy(() => import("./pages/UserProfilePage.jsx"));
const OtherUserProfilePage = lazy(() => import("./pages/OtherUserProfilePage.jsx"));
const StartChatPage  = lazy(() => import("./pages/StartChatPage.jsx"));
const DMPage         = lazy(() => import("./pages/DMPage.jsx"));
const Error404       = lazy(() => import("./pages/Error404.jsx"));

function PrivateRoute({ children }) {
  const { user } = useContext(AuthContext);
  return user ? children : <Navigate to="/login" replace />;
}
function PublicRoute({ children }) {
  const { user } = useContext(AuthContext);
  return !user ? children : <Navigate to="/dashboard" replace />;
}

function AuthenticatedApp() {
  return (
    <SocketProvider>
      <NotificationProvider>
        <AppShell>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/dashboard"           element={<Dashboard />} />
              <Route path="/groups"              element={<MyGroupsPage />} />
              <Route path="/groups/create"       element={<GroupCreatePage />} />
              <Route path="/groups/:groupId"     element={<GroupChatPage />} />
              <Route path="/groups/:groupId/calendar" element={<CalendarPage />} />
              <Route path="/my-groups"           element={<AllMyGroupsPage />} />
              <Route path="/profile"             element={<UserProfilePage />} />
              <Route path="/profile/:userId"     element={<OtherUserProfilePage />} />
              <Route path="/people"              element={<StartChatPage />} />
              <Route path="/dm/:userId"          element={<DMPage />} />
              <Route path="/onboarding"          element={<Onboarding />} />
              <Route path="*"                    element={<Error404 />} />
            </Routes>
          </Suspense>
        </AppShell>
      </NotificationProvider>
    </SocketProvider>
  );
}

export default function App() {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <PageLoader />;

  return (
    <Router>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/*" element={<PrivateRoute><AuthenticatedApp /></PrivateRoute>} />
        </Routes>
      </Suspense>
    </Router>
  );
}

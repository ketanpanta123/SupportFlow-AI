
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import WorkspaceSetup from "./pages/WorkspaceSetup";
import Tickets from "./pages/Tickets";
import TicketDetails from "./pages/TicketDetails";
import Team from "./pages/Team";
import Customers from "./pages/Customers";
import CustomerTicketDetails from "./pages/CustomerTicketDetails";

import Landing from "./pages/Landing";
import OrganizationDirectory from "./pages/OrganizationDirectory";
import OrganizationSupport from "./pages/OrganizationSupport";

const STAFF_ROLES = ["admin", "agent"];

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" theme="dark" richColors />

        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/organizations" element={<OrganizationDirectory />} />
          <Route path="/support/:slug" element={<OrganizationSupport />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Routes requiring authentication */}
          <Route element={<ProtectedRoute />}>
            <Route path="/workspace-setup" element={<WorkspaceSetup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route
              path="/my-tickets/:ticketId"
              element={<CustomerTicketDetails />}
            />

            {/* Staff-only routes */}
            <Route element={<ProtectedRoute allowedRoles={STAFF_ROLES} />}>
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/tickets/:ticketId" element={<TicketDetails />} />
              <Route path="/team" element={<Team />} />
              <Route path="/customers" element={<Customers />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

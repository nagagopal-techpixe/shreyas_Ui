import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import AdminLayout from "./components/AdminLayout";
import Login from "./Pages/Login";
import AdminRegister from "./Pages/AdminRegister";
import ResetPassword from "./Pages/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./Pages/Dashboard";
import LeadDetails from "./Pages/Users/LeadDetails";
// ads routes 
import MetaCallback from "./Pages/AdLeads/MetaCallback"; 


import { appRoutes, hasRouteAccess } from "./routes/routesConfig";

const PageLoader = () => {
  return (
    <div className="flex min-h-[300px] items-center justify-center text-slate-500">
      Loading...
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<AdminRegister />} />

          <Route path="/reset-password/:token" element={<ResetPassword />} />
          {/* ads routes */}
          <Route path="/meta/callback" element={<MetaCallback />} /> 


          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                hasRouteAccess("Admin Dashboard") ? (
                  <Dashboard />
                ) : (
                  <Navigate to="/dashboard/users" replace />
                )
              }
            />

            <Route path="registered-users/:id" element={<LeadDetails />} />

            <Route
              path="gateway"
              element={<Navigate to="/dashboard/gateway/email" replace />}
            />

            <Route
              path="gateway/messaging"
              element={<Navigate to="/dashboard/gateway/email" replace />}
            />

            {appRoutes
              .filter((route) => route.accessName !== "Admin Dashboard")
              .filter((route) => route.path !== "registered-users/:id")
              .filter((route) => route.path !== "")
              .map((route, index) => {
                const Component = route.element;
                const accessName = route.accessName || route.name;
                const canAccess = hasRouteAccess(accessName);

                return (
                  <Route
                    key={route.path || index}
                    path={route.path}
                    element={
                      canAccess ? (
                        <Component />
                      ) : (
                        <Navigate to="/dashboard/users" replace />
                      )
                    }
                  />
                );
              })}
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
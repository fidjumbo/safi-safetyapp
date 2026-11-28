
import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "../components/ProtectedRoute";
import AppShell from "../components/AppShell";

import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import UnauthorizedPage from "../pages/UnauthorizedPage";
import HomePage from "../pages/HomePage";

const OverviewPage = lazy(() => import("../pages/OverviewPage"));
const PermitTrackerPage = lazy(() => import("../pages/PermitTrackerPage"));
const PermitRecordsPage = lazy(() => import("../pages/PermitRecordsPage"));
const SafetyCheckPage = lazy(() => import("../pages/SafetyCheckPage"));
const SafetyKioskPage = lazy(() => import("../pages/SafetyKioskPage"));
const AdminUsersPage = lazy(() => import("../pages/AdminUsersPage"));
const CompaniesPage = lazy(() => import("../pages/CompaniesPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const OnboardingPage = lazy(() => import("../pages/OnboardingPage"));
const RegistrationPendingPage = lazy(
  () => import("../pages/RegistrationPendingPage"),
);
const PermitDailyRegisterPage = lazy(
  () => import("../pages/PermitDailyRegisterPage"),
);
const AdminApprovalsPage = lazy(() => import("../pages/AdminApprovalsPage"));
const DailySapClosuresPage = lazy(
  () => import("../pages/DailySapClosuresPage"),
);

function Loading() {
  return (
    <div className="grid min-h-[45vh] place-items-center">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-brand-700" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route
          path="/registration-pending"
          element={<RegistrationPendingPage />}
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/users/:id" element={<ProfilePage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
              <Route path="/overview" element={<OverviewPage />} />
            </Route>

            {/* Permit Tracker: Operator, SAP Personnel and Admin */}
            <Route
              element={
                <ProtectedRoute
                  roles={["ADMIN", "OPERATOR", "SAP_PERSONNEL"]}
                />
              }
            >
              <Route path="/permits" element={<DailySapClosuresPage />} />
              <Route
                path="/permits/record"
                element={<PermitTrackerPage />}
              />
            </Route>

            {/* Operator records */}
            <Route element={<ProtectedRoute roles={["OPERATOR"]} />}>
              <Route
                path="/permits/unmatched"
                element={<PermitRecordsPage kind="unmatched" />}
              />
              <Route
                path="/permits/pending"
                element={<PermitRecordsPage kind="pending" />}
              />
              <Route
                path="/permits/daily-register"
                element={<PermitDailyRegisterPage />}
              />
            </Route>

            {/* Safety Personnel */}
            <Route
              element={<ProtectedRoute roles={["SAFETY_PERSONNEL"]} />}
            >
              <Route path="/safety" element={<SafetyCheckPage />} />
              <Route path="/safety/kiosk" element={<SafetyKioskPage />} />
            </Route>

            {/* Admin */}
            <Route element={<ProtectedRoute roles={["ADMIN"]} />}>
              <Route
                path="/admin/approvals"
                element={<AdminApprovalsPage />}
              />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/companies" element={<CompaniesPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

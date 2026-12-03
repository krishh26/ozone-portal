import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { GuestRoute, ProtectedRoute } from "./auth/ProtectedRoute";
import { Toaster } from "./components/Toaster";
import { AppShell } from "./layout/AppShell";
import { AppointmentsPage } from "./pages/AppointmentsPage";
import { BlogFormPage } from "./pages/BlogFormPage";
import { BlogListPage } from "./pages/BlogListPage";
import { GalleryPage } from "./pages/GalleryPage";
import { InquiriesPage } from "./pages/InquiriesPage";
import { LoginPage } from "./pages/LoginPage";
import { ServiceFormPage } from "./pages/ServiceFormPage";
import { ServicesListPage } from "./pages/ServicesListPage";

const FormBuilderPage = lazy(() =>
  import("./pages/FormBuilderPage").then((module) => ({ default: module.FormBuilderPage })),
);
const FormResponsesPage = lazy(() =>
  import("./pages/FormResponsesPage").then((module) => ({ default: module.FormResponsesPage })),
);
const FormsListPage = lazy(() =>
  import("./pages/FormsListPage").then((module) => ({ default: module.FormsListPage })),
);
const PublicFormPage = lazy(() =>
  import("./pages/PublicFormPage").then((module) => ({ default: module.PublicFormPage })),
);

function RouteFallback() {
  return (
    <div className="grid min-h-[40vh] place-items-center text-sm text-slate-500">
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster />
      <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/forms/public/:publicId" element={<PublicFormPage />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/inquiries" element={<InquiriesPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/blog" element={<BlogListPage />} />
            <Route path="/blog/new" element={<BlogFormPage />} />
            <Route path="/blog/:id" element={<BlogFormPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/services" element={<ServicesListPage />} />
            <Route path="/services/new" element={<ServiceFormPage />} />
            <Route path="/services/:id" element={<ServiceFormPage />} />
            <Route path="/forms" element={<FormsListPage />} />
            <Route path="/forms/new" element={<FormBuilderPage />} />
            <Route path="/forms/responses" element={<FormResponsesPage />} />
            <Route path="/forms/:formId/edit" element={<FormBuilderPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/inquiries" replace />} />
      </Routes>
      </Suspense>
    </AuthProvider>
  );
}

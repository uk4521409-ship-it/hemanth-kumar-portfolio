import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import ToastContainer from './components/ui/ToastContainer'
import ProtectedRoute from './components/admin/ProtectedRoute'
import HomePage from './pages/HomePage'
import ProjectDetailsPage from './pages/ProjectDetailsPage'
import ResumePage from './pages/ResumePage'
import AdminLoginPage from './pages/AdminLoginPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import ProjectUploadPage from './pages/ProjectUploadPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/projects/:id" element={<ProjectDetailsPage />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/upload"
                  element={
                    <ProtectedRoute>
                      <ProjectUploadPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects/new"
                  element={
                    <ProtectedRoute>
                      <ProjectUploadPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects/:id/edit"
                  element={
                    <ProtectedRoute>
                      <ProjectUploadPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>
            <Footer />
            <ToastContainer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}

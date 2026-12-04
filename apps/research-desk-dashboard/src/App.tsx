import { Navigate, Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth.tsx'
import { Layout } from './components/Layout.tsx'
import { DataProvider } from './data/DataProvider.tsx'
import { ClientsPage } from './pages/ClientsPage.tsx'
import { LibraryPage } from './pages/LibraryPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { PrivacyPage } from './pages/PrivacyPage.tsx'
import { ReferenceFormPage } from './pages/ReferenceFormPage.tsx'
import { SettingsPage } from './pages/SettingsPage.tsx'

// Page addresses (see docs/wireframes.md for the screens):
//   /login                     sign in / create account
//   /privacy                   privacy policy (public)
//   /                          library: all references (?ref=id opens detail)
//   /client/:clientId          library: one client's references
//   /new                       new reference (?client=id preselects a client)
//   /references/:refId/edit    edit a reference
//   /clients                   manage clients (?add=1, ?edit=id)
//   /settings                  account, export, data
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route
        element={
          <RequireAuth>
            <DataProvider>
              <Layout />
            </DataProvider>
          </RequireAuth>
        }
      >
        <Route index element={<LibraryPage />} />
        <Route path="client/:clientId" element={<LibraryPage />} />
        <Route path="new" element={<ReferenceFormPage />} />
        <Route path="references/:refId/edit" element={<ReferenceFormPage />} />
        <Route path="clients" element={<ClientsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

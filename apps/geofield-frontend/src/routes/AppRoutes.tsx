import { Navigate, Route, Routes } from 'react-router-dom';
import { SystemStatusPage } from '../features/system-status/components/SystemStatusPage';
import { AppShell } from '../shared/components/AppShell';

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<SystemStatusPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

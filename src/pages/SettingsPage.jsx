import { useState } from 'react';
import { Button } from '../components/common/Button.jsx';
import { IconDownload, IconLogout } from '../components/common/Icons.jsx';
import { Input } from '../components/common/Input.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { exportUserDataBundle } from '../services/storageService.js';
import { downloadTextFile } from '../utils/csv.js';
import { getInitials } from '../utils/id.js';

export default function SettingsPage() {
  const { user, updateProfileName, logout } = useAuth();
  const { settings, updateSettings } = useTheme();
  const { submissions, resetDemoWorkspace } = useExamData();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const handleSaveName = (event) => {
    event.preventDefault();
    const res = updateProfileName(displayName);
    if (!res.ok) {
      setNameError(res.error);
      return;
    }
    setNameError('');
    showToast('Display name updated.', 'success');
  };

  const handleExportData = () => {
    const json = exportUserDataBundle(user, submissions, settings);
    downloadTextFile(json, 'examflow-user-data.json', 'application/json;charset=utf-8;');
    showToast('Local user data exported as JSON.', 'success');
  };

  const handleConfirmReset = () => {
    resetDemoWorkspace();
    setResetModalOpen(false);
    showToast('Demo data reset to factory defaults.', 'info');
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile &amp; Settings</h1>
          <p className="page-subtitle">
            Manage your simulated profile, theme preferences, examination behavior, and local data.
          </p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          <span className="avatar avatar-lg" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.2rem' }}>{user?.name}</h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              {user?.email} • <span style={{ textTransform: 'capitalize' }}>{user?.role}</span> (Demo Profile)
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveName} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 240px' }}>
            <Input
              label="Display Name"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={nameError}
            />
          </div>
          <Button type="submit">Save Profile Name</Button>
        </form>
      </section>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 className="card-title" style={{ marginBottom: '0.9rem' }}>
          Appearance &amp; Examination Preferences
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <div>
              <strong>Color Theme</strong>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Switch between light and dark interface themes (persisted across reloads).
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <Button
                size="sm"
                variant={settings.theme === 'light' ? 'primary' : 'secondary'}
                onClick={() => updateSettings({ theme: 'light' })}
              >
                Light
              </Button>
              <Button
                size="sm"
                variant={settings.theme === 'dark' ? 'primary' : 'secondary'}
                onClick={() => updateSettings({ theme: 'dark' })}
              >
                Dark
              </Button>
            </div>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(settings.reducedMotion)}
              onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
            />
            <span>
              <strong>Reduce Motion</strong> — Minimize UI transitions and animations.
            </span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={settings.tabSwitchWarnings !== false}
              onChange={(e) => updateSettings({ tabSwitchWarnings: e.target.checked })}
            />
            <span>
              <strong>Tab-Switch Warnings</strong> — Display a reminder toast when leaving an active exam tab.
            </span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={Boolean(settings.preferFullscreen)}
              onChange={(e) => updateSettings({ preferFullscreen: e.target.checked })}
            />
            <span>
              <strong>Prefer Fullscreen Mode</strong> — Attempt to launch fullscreen automatically when starting an exam.
            </span>
          </label>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title" style={{ marginBottom: '0.9rem' }}>
          Local Data Management
        </h2>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleExportData}>
            <IconDownload size={16} />
            <span>Export Local Data (JSON)</span>
          </Button>
          <Button variant="danger" onClick={() => setResetModalOpen(true)}>
            Reset Demo Data
          </Button>
          <Button variant="ghost" onClick={logout}>
            <IconLogout size={16} />
            <span>Log Out</span>
          </Button>
        </div>
      </section>

      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset All Demo Data?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmReset}>
              Yes, Reset Demo Data
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          This will restore the default seed examinations and 105 seed questions, clear all
          submitted examination history, and discard any active examination attempt.
        </p>
      </Modal>
    </div>
  );
}

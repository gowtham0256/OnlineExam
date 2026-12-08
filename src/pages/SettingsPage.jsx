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
    showToast('Profile name updated.', 'success');
  };

  const handleExportData = () => {
    const json = exportUserDataBundle(user, submissions, settings);
    downloadTextFile(json, 'examflow-user-data.json', 'application/json;charset=utf-8;');
    showToast('User data exported as JSON.', 'success');
  };

  const handleConfirmReset = () => {
    resetDemoWorkspace();
    setResetModalOpen(false);
    showToast('Demo data restored to default values.', 'info');
  };

  return (
    <div style={{ maxWidth: 760 }} className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Profile &amp; Settings</h1>
          <p className="page-subtitle">
            Manage your display name, appearance, examination behavior, and local browser data.
          </p>
        </div>
      </div>

      <section className="card stack-md">
        <div className="row-wrap">
          <span className="avatar avatar-lg" aria-hidden="true">
            {getInitials(user?.name)}
          </span>
          <div>
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.15rem' }}>{user?.name}</h2>
            <div className="text-small">
              {user?.email} • <span style={{ textTransform: 'capitalize' }}>{user?.role}</span> (Demo)
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveName} className="row-wrap" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: '1 1 240px' }}>
            <Input
              label="Display Name"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              error={nameError}
            />
          </div>
          <Button type="submit">Save Name</Button>
        </form>
      </section>

      <section className="card stack-md">
        <h2 className="card-title">Preferences</h2>

        <div className="row-between">
          <div>
            <strong>Color Theme</strong>
            <div className="text-small">Choose light or dark mode.</div>
          </div>
          <div className="row-wrap">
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

        <label className="row-wrap" style={{ cursor: 'pointer', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={Boolean(settings.reducedMotion)}
            onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
          />
          <span>Reduce interface transitions</span>
        </label>

        <label className="row-wrap" style={{ cursor: 'pointer', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={settings.tabSwitchWarnings !== false}
            onChange={(e) => updateSettings({ tabSwitchWarnings: e.target.checked })}
          />
          <span>Show warning when switching tabs during an active exam</span>
        </label>

        <label className="row-wrap" style={{ cursor: 'pointer', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked={Boolean(settings.preferFullscreen)}
            onChange={(e) => updateSettings({ preferFullscreen: e.target.checked })}
          />
          <span>Request fullscreen mode when starting an examination</span>
        </label>
      </section>

      <section className="card stack-md">
        <h2 className="card-title">Local Data</h2>
        <div className="row-wrap">
          <Button variant="secondary" onClick={handleExportData}>
            <IconDownload size={15} />
            <span>Export Data (JSON)</span>
          </Button>
          <Button variant="danger" onClick={() => setResetModalOpen(true)}>
            Reset Demo Data
          </Button>
          <Button variant="ghost" onClick={logout}>
            <IconLogout size={15} />
            <span>Log Out</span>
          </Button>
        </div>
      </section>

      <Modal
        isOpen={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Demo Data?"
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmReset}>
              Reset Data
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          This restores the default examinations and 105 seed questions, clears all recorded
          history, and discards any in-progress examination.
        </p>
      </Modal>
    </div>
  );
}

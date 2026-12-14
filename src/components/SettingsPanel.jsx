import { useState } from 'react';
import {
  Cloud,
  CloudOff,
  Smartphone,
  Sun,
  Moon,
  Monitor,
  Check,
  Trash2,
  Copy,
  Sparkles,
} from 'lucide-react';
import { INDIAN_THEMES } from '../data/indianThemes';
import {
  clearRuntimeFirebaseConfig,
  getActiveFirebaseConfig,
  getSavedRuntimeConfig,
  parseFirebaseSnippet,
  saveRuntimeFirebaseConfig,
} from '../firebase';

const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /cafes/{cafeId} {
      allow read, write: if true;
    }
  }
}`;

export default function SettingsPanel({
  syncStatus,
  themeMode,
  onChangeTheme,
  indianThemePref,
  onChangeIndianThemePref,
  resolvedIndianTheme,
  autoDetectedTheme,
  deviceName,
  onChangeDeviceName,
  mobileLandscape,
  onChangeMobileLandscape,
  onFirebaseReconfigured,
}) {
  const activeCfg = getActiveFirebaseConfig();
  const hasSavedRuntime = Boolean(getSavedRuntimeConfig());
  const [snippet, setSnippet] = useState(
    activeCfg ? JSON.stringify(activeCfg, null, 2) : ''
  );
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [copiedRules, setCopiedRules] = useState(false);

  const handleSaveFirebase = () => {
    try {
      const parsed = parseFirebaseSnippet(snippet);
      saveRuntimeFirebaseConfig(parsed);
      setFeedback({
        type: 'ok',
        text: `Connected to Firebase project "${parsed.projectId}". Syncing live!`,
      });
      onFirebaseReconfigured();
    } catch (err) {
      setFeedback({ type: 'err', text: err.message });
    }
  };

  const handleDisconnectRuntime = () => {
    clearRuntimeFirebaseConfig();
    setSnippet('');
    setFeedback({
      type: 'ok',
      text: 'Removed saved Firebase config. Using .env or Local Mode.',
    });
    onFirebaseReconfigured();
  };

  const handleCopyRules = () => {
    navigator.clipboard?.writeText(FIRESTORE_RULES_SNIPPET);
    setCopiedRules(true);
    setTimeout(() => setCopiedRules(false), 1800);
  };

  const seasons = Object.values(INDIAN_THEMES).filter((t) => t.category === 'season');
  const festivals = Object.values(INDIAN_THEMES).filter((t) => t.category === 'festival');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Indian Season & Festival Liquid Glass Theme */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>India Season &amp; Festival Theme</span>
          <Sparkles size={14} style={{ color: 'var(--rose)' }} />
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 0, marginBottom: 10 }}>
          Liquid Glass colors change automatically for Indian seasons (Ritu) &amp; festivals using
          IST ({resolvedIndianTheme.dateIso}). Currently active:{' '}
          <strong>
            {resolvedIndianTheme.theme.emoji} {resolvedIndianTheme.theme.name}
          </strong>{' '}
          ({indianThemePref === 'auto' ? 'Auto' : 'Manual Preview'}).
        </p>

        <button
          type="button"
          className={`ios-btn ${indianThemePref === 'auto' ? 'primary' : 'secondary'}`}
          style={{ marginBottom: 12, padding: '10px 14px', fontSize: 13 }}
          onClick={() => onChangeIndianThemePref('auto')}
        >
          <Sparkles size={15} />
          Auto (India Calendar: {autoDetectedTheme.theme.emoji} {autoDetectedTheme.theme.name})
        </button>

        <div className="ios-field" style={{ marginBottom: 10 }}>
          <label>Indian Seasons (Ritu)</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {seasons.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pill-btn ${indianThemePref === item.id ? 'active' : ''}`}
                onClick={() => onChangeIndianThemePref(item.id)}
              >
                {item.emoji} {item.badge}
              </button>
            ))}
          </div>
        </div>

        <div className="ios-field" style={{ marginBottom: 0 }}>
          <label>Indian Festivals (Preview / Pin)</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {festivals.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`pill-btn ${indianThemePref === item.id ? 'active' : ''}`}
                onClick={() => onChangeIndianThemePref(item.id)}
              >
                {item.emoji} {item.badge}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Device & Staff Identity */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Service Device & Theme</span>
          <Smartphone size={14} />
        </div>

        <div className="ios-field">
          <label>Staff / Device Label (shown when locking tables)</label>
          <input
            className="ios-input"
            type="text"
            value={deviceName}
            placeholder="e.g. Service Counter, iPhone 1, Android Tab"
            onChange={(e) => onChangeDeviceName(e.target.value)}
          />
        </div>

        <div className="ios-field" style={{ marginBottom: 12 }}>
          <label>Mobile Phone Layout Orientation</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className={`pill-btn ${mobileLandscape ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '9px 10px' }}
              onClick={() => onChangeMobileLandscape(true)}
            >
              Landscape (Recommended)
            </button>
            <button
              type="button"
              className={`pill-btn ${!mobileLandscape ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '9px 10px' }}
              onClick={() => onChangeMobileLandscape(false)}
            >
              Portrait
            </button>
          </div>
        </div>

        <div className="ios-field" style={{ marginBottom: 0 }}>
          <label>iOS Appearance</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { id: 'light', label: 'Light', icon: Sun },
              { id: 'dark', label: 'Dark', icon: Moon },
              { id: 'system', label: 'Auto', icon: Monitor },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pill-btn ${themeMode === item.id ? 'active' : ''}`}
                  style={{ justifyContent: 'center', padding: '9px 10px' }}
                  onClick={() => onChangeTheme(item.id)}
                >
                  <Icon size={14} /> {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Firebase Live Sync Card */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Firebase Cloud Database</span>
          {syncStatus.mode === 'firebase' ? (
            <span style={{ color: 'var(--ios-green)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Cloud size={14} /> {syncStatus.label}
            </span>
          ) : (
            <span style={{ color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CloudOff size={14} /> {syncStatus.label}
            </span>
          )}
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 0 }}>
          {syncStatus.detail}. Paste your Firebase Web App config (JSON or JS snippet from Firebase
          Console) below to sync iPhone, Android, Tablet &amp; Windows in real time.
        </p>

        <div className="ios-field">
          <label>Firebase Web Config (JSON or JS const firebaseConfig)</label>
          <textarea
            className="ios-textarea"
            rows={6}
            placeholder={`{\n  "apiKey": "...",\n  "authDomain": "...",\n  "projectId": "...",\n  "appId": "..."\n}`}
            value={snippet}
            onChange={(e) => setSnippet(e.target.value)}
            style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}
          />
        </div>

        {feedback.text && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              marginBottom: 10,
              fontSize: 12,
              fontWeight: 600,
              background:
                feedback.type === 'err' ? 'rgba(255,59,48,0.14)' : 'var(--ios-green-soft)',
              color: feedback.type === 'err' ? 'var(--ios-red)' : 'var(--ios-green)',
            }}
          >
            {feedback.text}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="ios-btn primary" onClick={handleSaveFirebase}>
            <Check size={16} /> Save &amp; Connect Firebase
          </button>
          {hasSavedRuntime && (
            <button
              type="button"
              className="ios-btn danger-soft"
              style={{ width: 'auto', padding: '0 14px' }}
              onClick={handleDisconnectRuntime}
              title="Clear saved Firebase config"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>

        {/* Firestore Rules Helper */}
        <div
          style={{
            marginTop: 14,
            padding: 10,
            borderRadius: 12,
            background: 'var(--bg-app)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--text-secondary)',
              marginBottom: 6,
            }}
          >
            <span>Firestore Rules (Collection: cafes)</span>
            <button type="button" className="pill-btn" onClick={handleCopyRules}>
              <Copy size={11} /> {copiedRules ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre
            style={{
              margin: 0,
              fontSize: 11,
              overflowX: 'auto',
              color: 'var(--text-secondary)',
              fontFamily: 'ui-monospace, monospace',
            }}
          >
            {FIRESTORE_RULES_SNIPPET}
          </pre>
        </div>
      </div>

      {/* Cross-Platform App Install Tips */}
      <div className="ios-card">
        <div className="ios-card-title">
          <span>Install as App (iPhone, Android, Windows)</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', display: 'grid', gap: 7 }}>
          <div>
            <strong>iPhone / iPad (Safari):</strong> Tap <strong>Share</strong> →{' '}
            <strong>Add to Home Screen</strong> for full-screen iOS app mode.
          </div>
          <div>
            <strong>Android (Chrome):</strong> Tap menu <strong>⋮</strong> →{' '}
            <strong>Install app</strong> or <strong>Add to Home screen</strong>.
          </div>
          <div>
            <strong>Windows Desktop (Edge / Chrome):</strong> Click the <strong>Install</strong>{' '}
            icon in the address bar to launch Buns N Roses as a standalone desktop app.
          </div>
        </div>
      </div>
    </div>
  );
}

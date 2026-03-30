import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Cpu, Check, RefreshCw } from 'lucide-react';

function formatSize(bytes) {
  if (!bytes) return '';
  const gb = bytes / 1e9;
  if (gb >= 1) return ` · ${gb.toFixed(1)}GB`;
  const mb = bytes / 1e6;
  return ` · ${mb.toFixed(0)}MB`;
}

const ModelSelector = ({ models, selectedModel, onSelectModel, onRefresh, isRefreshing }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectedInfo = models.find((m) => m.name === selectedModel);

  return (
    <div className="model-selector-wrapper" ref={ref}>
      <div className="model-selector-label">
        <Cpu size={12} />
        <span>Model</span>
        <button
          className="model-refresh-btn"
          onClick={onRefresh}
          title="Refresh model list"
          disabled={isRefreshing}
        >
          <RefreshCw size={11} className={isRefreshing ? 'spinning' : ''} />
        </button>
      </div>

      <button
        className={`model-selector-btn ${open ? 'open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        title="Click to change model"
      >
        <span className="model-selector-name">
          {selectedModel || 'Select model…'}
        </span>
        <ChevronDown size={13} className={`model-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="model-dropdown">
          {models.length === 0 ? (
            <div className="model-dropdown-empty">
              No models found.<br />
              Run <code>ollama pull llama3.2:3b</code>
            </div>
          ) : (
            models.map((model) => (
              <button
                key={model.name}
                className={`model-option ${model.name === selectedModel ? 'active' : ''}`}
                onClick={() => {
                  onSelectModel(model.name);
                  setOpen(false);
                }}
              >
                <div className="model-option-info">
                  <span className="model-option-name">{model.name}</span>
                  <span className="model-option-size">{formatSize(model.size)}</span>
                </div>
                {model.name === selectedModel && (
                  <Check size={12} className="model-check" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default ModelSelector;

import React, { useEffect, useState } from 'react';
import { CONCEPTS } from '../../data/concepts';
import { useAppStore } from '../../store/appStore';

export const ConceptModal: React.FC = () => {
  const { activeConcept, setActiveConcept } = useAppStore();
  const [disclosureLevel, setDisclosureLevel] = useState<'simple' | 'technical' | 'formula'>('simple');

  useEffect(() => {
    if (!activeConcept) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveConcept(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeConcept, setActiveConcept]);

  if (!activeConcept) return null;
  const concept = CONCEPTS[activeConcept];
  if (!concept) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={() => setActiveConcept(null)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="concept-title"
    >
      <div
        className="modal-content card"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 580,
          width: '90%',
          background: 'var(--ds-bg-panel)',
          color: 'var(--ds-text-main)',
          border: '1px solid var(--ds-border)',
          boxShadow: 'var(--ds-shadow-overlay)',
        }}
      >
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--ds-border)' }}>
          <div>
            <span
              style={{
                fontSize: '0.625rem',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--ds-accent-primary)',
                fontWeight: 600,
              }}
            >
              {concept.category}
            </span>
            <h3 id="concept-title" style={{ fontSize: '1.05rem', margin: '2px 0 0 0', color: 'var(--ds-text-main)' }}>
              {concept.name}
            </h3>
          </div>
          <button
            className="btn btn-secondary"
            onClick={() => setActiveConcept(null)}
            style={{ padding: '2px 8px', fontSize: '0.8125rem' }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Summary */}
          <div
            style={{
              padding: '8px 12px',
              background: 'var(--ds-bg-panel-subtle)',
              border: '1px solid var(--ds-border-subtle)',
              borderRadius: 4,
              fontSize: '0.8125rem',
              color: 'var(--ds-text-secondary)',
              fontWeight: 500,
            }}
          >
            {concept.summary}
          </div>

          {/* Progressive disclosure selector */}
          <div style={{ display: 'flex', gap: 6, borderBottom: '1px solid var(--ds-border)', paddingBottom: 8 }}>
            <button
              className={`mode-tab ${disclosureLevel === 'simple' ? 'active' : ''}`}
              onClick={() => setDisclosureLevel('simple')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              1. Plain Language
            </button>
            <button
              className={`mode-tab ${disclosureLevel === 'technical' ? 'active' : ''}`}
              onClick={() => setDisclosureLevel('technical')}
              style={{ fontSize: '0.75rem', padding: '4px 10px' }}
            >
              2. Technical Model
            </button>
            {concept.formula && (
              <button
                className={`mode-tab ${disclosureLevel === 'formula' ? 'active' : ''}`}
                onClick={() => setDisclosureLevel('formula')}
                style={{ fontSize: '0.75rem', padding: '4px 10px' }}
              >
                3. Mathematics
              </button>
            )}
          </div>

          {/* Level 1: Simple */}
          {disclosureLevel === 'simple' && (
            <div style={{ fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--ds-text-main)' }}>
              <p style={{ margin: 0 }}>{concept.simpleExplanation}</p>
            </div>
          )}

          {/* Level 2: Technical */}
          {disclosureLevel === 'technical' && (
            <div style={{ fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--ds-text-main)' }}>
              <p style={{ margin: 0 }}>{concept.technicalExplanation}</p>
            </div>
          )}

          {/* Level 3: Formula */}
          {disclosureLevel === 'formula' && concept.formula && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  padding: '12px 14px',
                  background: 'var(--ds-bg-panel-subtle)',
                  border: '1px solid var(--ds-border)',
                  borderRadius: 4,
                  fontFamily: 'var(--ds-font-mono)',
                  fontSize: '0.8125rem',
                  color: 'var(--ds-text-main)',
                  overflowX: 'auto',
                }}
              >
                {concept.formula}
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--ds-text-muted)', margin: 0 }}>
                Formal definition implemented in the frozen scientific core.
              </p>
            </div>
          )}

          {/* Why It Matters */}
          <div
            style={{
              padding: '10px 12px',
              background: 'var(--ds-status-warning-bg)',
              border: '1px solid var(--ds-status-warning-border)',
              borderRadius: 4,
              fontSize: '0.75rem',
              color: 'var(--ds-status-warning-text)',
              lineHeight: 1.5,
            }}
          >
            <strong>Why This Matters in 5G:</strong> {concept.whyItMatters}
          </div>
        </div>
      </div>
    </div>
  );
};

export const ConceptTrigger: React.FC<{ conceptKey: string; label?: string }> = ({
  conceptKey,
  label = '?',
}) => {
  const { setActiveConcept } = useAppStore();
  const isIconOnly = label.trim() === '?';

  return (
    <button
      type="button"
      className={`ds-concept-trigger ${isIconOnly ? 'ds-concept-trigger--icon' : ''}`.trim()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActiveConcept(conceptKey);
      }}
      title={`Explain ${conceptKey.replace('_', ' ')}`}
      aria-label={`Learn about ${conceptKey.replace('_', ' ')}`}
    >
      {isIconOnly ? (
        '?'
      ) : (
        <>
          <span className="ds-concept-trigger-mark" aria-hidden="true">?</span>
          <span>{label}</span>
        </>
      )}
    </button>
  );
};

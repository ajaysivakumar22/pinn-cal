import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type SelectHTMLAttributes } from 'react';

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export interface EngineeringPanelProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
  headingLevel?: 'h2' | 'h3';
  className?: string;
  children: ReactNode;
}

export function EngineeringPanel({
  title,
  subtitle,
  actions,
  footer,
  compact = false,
  headingLevel = 'h3',
  className,
  children,
}: EngineeringPanelProps) {
  const TitleTag = headingLevel;
  return (
    <section className={cx('ds-panel', compact && 'ds-panel--compact', className)}>
      {title || subtitle || actions ? (
        <div className="ds-panel-header">
          <div className="ds-panel-title-wrap">
            {title ? <TitleTag className="ds-panel-title">{title}</TitleTag> : null}
            {subtitle ? <span className="ds-panel-subtitle">{subtitle}</span> : null}
          </div>
          {actions ? <div className="ds-panel-actions">{actions}</div> : null}
        </div>
      ) : null}
      <div className="ds-panel-body">{children}</div>
      {footer ? <div className="ds-panel-footer">{footer}</div> : null}
    </section>
  );
}

export interface EngineeringSectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  headingLevel?: 'h1' | 'h2';
  className?: string;
}

export function EngineeringSectionHeader({
  eyebrow,
  title,
  description,
  actions,
  headingLevel = 'h1',
  className,
}: EngineeringSectionHeaderProps) {
  const HeadingTag = headingLevel;
  return (
    <div className={cx('ds-section-header', className)}>
      <div>
        {eyebrow ? <span className="ds-section-eyebrow">{eyebrow}</span> : null}
        <HeadingTag className="ds-section-title">{title}</HeadingTag>
        {description ? <p className="ds-section-description">{description}</p> : null}
      </div>
      {actions ? <div className="ds-panel-actions">{actions}</div> : null}
    </div>
  );
}

export interface EngineeringToolbarProps {
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}

export function EngineeringToolbar({ ariaLabel = 'Workspace toolbar', className, children }: EngineeringToolbarProps) {
  return (
    <div className={cx('ds-toolbar', className)} role="toolbar" aria-label={ariaLabel}>
      {children}
    </div>
  );
}

export function ToolbarDivider() {
  return <span className="ds-toolbar-divider" aria-hidden="true" />;
}

export type EngineeringButtonVariant = 'default' | 'primary' | 'secondary' | 'ghost' | 'danger';

export interface EngineeringButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: EngineeringButtonVariant;
  compact?: boolean;
}

export function EngineeringButton({
  variant = 'default',
  compact = false,
  type = 'button',
  className,
  children,
  ...rest
}: EngineeringButtonProps) {
  const variantClass = variant !== 'default' ? `ds-btn--${variant}` : undefined;
  return (
    <button
      type={type}
      className={cx('ds-btn', variantClass, compact && 'ds-btn--sm', className)}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface EngineeringInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  unit?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export function EngineeringInput({
  label,
  unit,
  hint,
  error,
  id,
  className,
  containerClassName,
  ...rest
}: EngineeringInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descId = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className={cx('ds-field', containerClassName)}>
      <div className="ds-field-label-row">
        <label className="ds-field-label" htmlFor={inputId}>
          {label}
        </label>
      </div>
      <div className="ds-field-control-wrap">
        <input
          id={inputId}
          className={cx('ds-input', Boolean(unit) && 'ds-input--has-unit', Boolean(error) && 'ds-input--error', className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={descId}
          {...rest}
        />
        {unit ? <span className="ds-input-unit">{unit}</span> : null}
      </div>
      {error ? (
        <span id={descId} className="ds-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={descId} className="ds-field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface EngineeringSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
  hint?: string;
  error?: string;
  containerClassName?: string;
}

export function EngineeringSelect({
  label,
  options,
  hint,
  error,
  id,
  className,
  containerClassName,
  ...rest
}: EngineeringSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const descId = error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined;

  return (
    <div className={cx('ds-field', containerClassName)}>
      <label className="ds-field-label" htmlFor={selectId}>
        {label}
      </label>
      <select
        id={selectId}
        className={cx('ds-select', Boolean(error) && 'ds-select--error', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={descId}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
      {error ? (
        <span id={descId} className="ds-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span id={descId} className="ds-field-hint">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  disabled?: boolean;
}

export interface EngineeringTabsProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
}

export function EngineeringTabs<T extends string = string>({
  tabs,
  activeId,
  onChange,
  ariaLabel = 'Section views',
  className,
}: EngineeringTabsProps<T>) {
  const enabledTabs = tabs.filter((t) => !t.disabled);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentId: T) => {
    if (enabledTabs.length === 0) return;
    const idx = enabledTabs.findIndex((t) => t.id === currentId);
    if (idx === -1) return;

    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (idx + 1) % enabledTabs.length;
    else if (event.key === 'ArrowLeft') nextIdx = (idx - 1 + enabledTabs.length) % enabledTabs.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = enabledTabs.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const target = enabledTabs[nextIdx];
      onChange(target.id);
    }
  };

  return (
    <div className={cx('ds-tablist', className)} role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const selected = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            disabled={tab.disabled}
            className={cx('ds-tab', selected && 'ds-tab--active')}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, tab.id)}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export type StatusTone = 'success' | 'warning' | 'error' | 'neutral' | 'info';

const STATUS_SYMBOL: Record<StatusTone, string> = {
  success: 'OK',
  warning: '!',
  error: 'ERR',
  neutral: '—',
  info: 'i',
};

export interface EngineeringStatusBadgeProps {
  tone?: StatusTone;
  label: string;
  symbol?: string;
  className?: string;
}

export function EngineeringStatusBadge({
  tone = 'neutral',
  label,
  symbol,
  className,
}: EngineeringStatusBadgeProps) {
  return (
    <span className={cx('ds-status-badge', `ds-status-badge--${tone}`, className)}>
      <span className="ds-status-symbol" aria-hidden="true">
        [{symbol ?? STATUS_SYMBOL[tone]}]
      </span>
      <span>{label}</span>
    </span>
  );
}

export interface EngineeringNoticeProps {
  tone?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  body?: string;
  action?: ReactNode;
  className?: string;
}

export function EngineeringNotice({
  tone = 'info',
  title,
  body,
  action,
  className,
}: EngineeringNoticeProps) {
  return (
    <div
      className={cx('ds-notice', `ds-notice--${tone}`, className)}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <div>
        <p className="ds-notice-title">{title}</p>
        {body ? <p className="ds-notice-body">{body}</p> : null}
      </div>
      {action ? <div className="ds-panel-actions">{action}</div> : null}
    </div>
  );
}

export interface ParameterGroupProps {
  title: string;
  rightLabel?: string;
  className?: string;
  children: ReactNode;
}

export function ParameterGroup({ title, rightLabel, className, children }: ParameterGroupProps) {
  const titleId = useId();
  return (
    <div className={cx('ds-param-group', className)} role="group" aria-labelledby={titleId}>
      <div className="ds-param-group-header">
        <span id={titleId} className="ds-param-group-title">{title}</span>
        {rightLabel ? <span className="ds-param-group-right">{rightLabel}</span> : null}
      </div>
      <div className="ds-param-group-body">{children}</div>
    </div>
  );
}

export interface PropertyRowProps {
  label: string;
  value: string | number;
  unit?: string;
  className?: string;
}

export function PropertyRow({ label, value, unit, className }: PropertyRowProps) {
  return (
    <div className={cx('ds-prop-row', className)}>
      <span className="ds-prop-label">{label}</span>
      <span className="ds-prop-value">
        {value}
        {unit ? <span className="ds-prop-unit">{unit}</span> : null}
      </span>
    </div>
  );
}

export interface EngineeringMetricProps {
  label: string;
  value: string | number;
  unit?: string;
  caption?: string;
  tone?: 'default' | 'success' | 'warning' | 'error' | 'neural';
  className?: string;
}

export function EngineeringMetric({
  label,
  value,
  unit,
  caption,
  tone = 'default',
  className,
}: EngineeringMetricProps) {
  const toneClass = tone !== 'default' ? `ds-metric--${tone}` : undefined;
  return (
    <div className={cx('ds-metric', toneClass, className)}>
      <span className="ds-metric-label">{label}</span>
      <div className="ds-metric-value-row">
        <span className="ds-metric-value">{value}</span>
        {unit ? <span className="ds-metric-unit">{unit}</span> : null}
      </div>
      {caption ? <span className="ds-metric-caption">{caption}</span> : null}
    </div>
  );
}

export interface EngineeringLoadingProps {
  label?: string;
  detail?: string;
  className?: string;
}

export function EngineeringLoading({
  label = 'Executing simulation',
  detail,
  className,
}: EngineeringLoadingProps) {
  return (
    <div className={cx('ds-loading', className)} role="status" aria-live="polite" aria-busy="true">
      <span className="ds-spinner" aria-hidden="true" />
      <div>
        <div>{label}</div>
        {detail ? <div className="ds-field-hint">{detail}</div> : null}
      </div>
    </div>
  );
}

export interface EngineeringEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
  mascot?: ReactNode;
  className?: string;
}

export function EngineeringEmptyState({
  title,
  description,
  action,
  mascot,
  className,
}: EngineeringEmptyStateProps) {
  return (
    <div className={cx('ds-empty', className)}>
      {mascot}
      <h4 className="ds-empty-title">{title}</h4>
      <p className="ds-empty-body">{description}</p>
      {action ? <div>{action}</div> : null}
    </div>
  );
}

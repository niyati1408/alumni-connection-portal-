import { useId } from 'react'

export default function SelectField({
  label,
  error,
  helperText,
  options = [],
  placeholder = 'Select an option',
  className = '',
  required = false,
  ...props
}) {
  const id = useId()
  const errorId = `${id}-error`
  const helperId = `${id}-helper`

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-text-muted">
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        <select
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          required={required}
          className={`w-full appearance-none rounded-lg border bg-surface px-3.5 py-2.5 pr-10 text-sm text-text transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
            error
              ? 'border-error bg-error-light/30 focus-visible:outline-error'
              : 'border-border/80 hover:border-border-strong focus:border-primary'
          }`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            if (typeof opt === 'string') {
              return (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              )
            }
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          })}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-text-muted">
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-error flex items-center gap-1 mt-0.5">
          <span>⚠</span> {error}
        </p>
      )}

      {!error && helperText && (
        <p id={helperId} className="text-xs text-text-muted mt-0.5">
          {helperText}
        </p>
      )}
    </div>
  )
}

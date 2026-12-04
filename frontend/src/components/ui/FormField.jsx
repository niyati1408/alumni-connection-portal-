import { useId } from 'react'

export default function FormField({
  label,
  error,
  helperText,
  type = 'text',
  as = 'input',
  icon,
  className = '',
  required = false,
  ...props
}) {
  const id = useId()
  const errorId = `${id}-error`
  const helperId = `${id}-helper`
  const Component = as

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center justify-between">
          <span>
            {label}
            {required && <span className="text-error ml-1">*</span>}
          </span>
          {props.maxLength && props.value !== undefined && (
            <span className="text-[11px] font-normal text-text-subtle">
              {String(props.value).length}/{props.maxLength}
            </span>
          )}
        </label>
      )}

      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3.5 text-text-muted pointer-events-none shrink-0">
            {icon}
          </span>
        )}
        <Component
          id={id}
          type={as === 'input' ? type : undefined}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helperText ? helperId : undefined}
          required={required}
          className={`w-full rounded-lg border bg-surface py-2.5 text-sm text-text placeholder:text-text-subtle/60 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-primary ${
            icon ? 'pl-10 pr-3.5' : 'px-3.5'
          } ${
            error
              ? 'border-error bg-error-light/30 focus-visible:outline-error'
              : 'border-border/80 hover:border-border-strong focus:border-primary'
          }`}
          {...props}
        />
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

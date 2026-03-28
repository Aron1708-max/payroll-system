import { InputHTMLAttributes, forwardRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  action?: ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, action, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-text-primary mb-1.5">
            {label}
            {props.required && <span className="text-error ml-1">*</span>}
          </label>
        )}
        {action ? (
          <div className="flex gap-2">
            <input
              ref={ref}
              id={id}
              className={cn(
                'flex-1 px-3 py-2.5 bg-surface border border-border rounded-md text-text-primary placeholder:text-text-muted',
                'transition-all duration-200 ease-out',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
                'disabled:bg-surface-alt disabled:cursor-not-allowed',
                error && 'border-error focus:ring-error focus:border-error',
                className
              )}
              {...props}
            />
            {action}
          </div>
        ) : (
          <input
            ref={ref}
            id={id}
            className={cn(
              'w-full px-3 py-2.5 bg-surface border border-border rounded-md text-text-primary placeholder:text-text-muted',
              'transition-all duration-200 ease-out',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              'disabled:bg-surface-alt disabled:cursor-not-allowed',
              error && 'border-error focus:ring-error focus:border-error',
              className
            )}
            {...props}
          />
        )}
        {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
        {hint && !error && <p className="mt-1.5 text-sm text-text-muted">{hint}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };

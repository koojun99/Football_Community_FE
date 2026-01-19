import React from "react";

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="mb-4">
        {label && (
          <label
            htmlFor={props.id}
            className="block mb-2 font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          {...props}
          className={`
            w-full px-3 py-2 border rounded-lg
            bg-background-white text-text-primary
            focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent
            resize-vertical
            ${error ? "border-red-500" : "border-border-color"}
            ${className}
          `}
        />
        {error && (
          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;

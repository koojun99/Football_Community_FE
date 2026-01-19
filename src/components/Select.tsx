import React from "react";

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: SelectOption[];
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className = "", options, ...props }, ref) => {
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
        <select
          ref={ref}
          {...props}
          className={`
            w-full px-3 py-2 border rounded-lg
            bg-background-white text-text-primary
            focus:outline-none focus:ring-2 focus:ring-primary-blue focus:border-transparent
            ${error ? "border-red-500" : "border-border-color"}
            ${className}
          `}
        >
          <option value="">선택해주세요</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && (
          <p className="mt-1 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
export default Select;

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  isLoading?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function Button({
  children,
  variant = "primary",
  isLoading = false,
  size = "md",
  disabled,
  className = "",
  ...props
}: ButtonProps) {
  const baseClasses = "font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const variantClasses = {
    primary: "bg-primary-blue text-white hover:bg-primary-blue-hover",
    secondary: "bg-white text-primary-blue border-2 border-primary-blue hover:bg-primary-blue-light",
    ghost: "bg-transparent text-primary-blue hover:bg-primary-blue-light",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
    >
      {isLoading ? "로딩 중..." : children}
    </button>
  );
}

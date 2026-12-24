import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
}

export default function Card({
  children,
  className = "",
  onClick,
  selected = false,
  disabled = false,
}: CardProps) {
  const baseStyles =
    "bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl p-4 transition-all duration-200";
  const interactiveStyles =
    onClick && !disabled
      ? "cursor-pointer hover:bg-slate-800/70 hover:border-slate-600/50 active:scale-98"
      : "";
  const selectedStyles = selected
    ? "ring-2 ring-orange-500 border-orange-500/50 bg-slate-800/80"
    : "";
  const disabledStyles = disabled ? "opacity-50 cursor-not-allowed" : "";

  return (
    <div
      className={`${baseStyles} ${interactiveStyles} ${selectedStyles} ${disabledStyles} ${className}`}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </div>
  );
}

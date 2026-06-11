"use client";

import React from "react";
import { X } from "lucide-react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
}: ModalProps) {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-2xl",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div
        className={`relative bg-(--bg-secondary) border border-(--border) rounded-2xl shadow-2xl ${sizeClasses[size]} w-full mx-4 animate-fade-in`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-(--border) p-6">
          <h2 className="text-xl font-bold text-(--text)">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-(--bg-tertiary) rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-(--text-secondary)" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

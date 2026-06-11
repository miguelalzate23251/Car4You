import React from "react";

interface FeatureCardProps {
  title: string;
  desc: string;
  icon: React.ReactNode;
}

export default function FeatureCard({ title, desc, icon }: FeatureCardProps) {
  return (
    <div className="group card-elegant cursor-default">
      {/* Icon wrapper */}
      <div
        className="
          w-12 h-12 rounded-[14px] flex items-center justify-center mb-5
          bg-(--accent-600)/10 border border-(--accent-500)/20
          text-(--accent-400)
          transition-all duration-300
          group-hover:bg-(--accent-600)/20
          group-hover:scale-110
          group-hover:text-(--accent-300)
        "
      >
        {icon}
      </div>

      <h4 className="font-bold text-(--text) text-lg mb-2 group-hover:text-(--accent-400) transition-colors duration-300">
        {title}
      </h4>
      <p className="text-sm text-(--text-secondary) leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

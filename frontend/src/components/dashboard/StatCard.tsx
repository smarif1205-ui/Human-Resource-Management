
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
}

function StatCard({
  title,
  value,
  description,
  icon: Icon
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <h3>{title}</h3>
        <Icon size={24} />
      </div>

      <h2>{value}</h2>

      <p>{description}</p>
    </div>
  );
}

export default StatCard;

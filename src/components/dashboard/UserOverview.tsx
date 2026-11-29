import {
  BriefcaseBusiness,
  Check,
  Mail,
  UsersRound,
} from "lucide-react";
import type { DashboardMetrics } from "@/types/user";
import MetricCard from "@/components/dashboard/MetricCard";

export default function UserOverview({ metrics }: { metrics: DashboardMetrics }) {
  return (
    <section
      aria-label="User overview"
      className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <MetricCard
        label="Total members"
        value={metrics.totalMembers.toLocaleString()}
        change="12.8%"
        trend="up"
        icon={UsersRound}
        iconColor="bg-indigo-50 text-indigo-600"
      />
      <MetricCard
        label="Active users"
        value={metrics.activeMembers.toLocaleString()}
        change="8.2%"
        trend="up"
        icon={Check}
        iconColor="bg-emerald-50 text-emerald-600"
      />
      <MetricCard
        label="Pending invites"
        value={metrics.pendingInvites.toString()}
        change="2 new"
        trend="neutral"
        icon={Mail}
        iconColor="bg-amber-50 text-amber-600"
      />
      <MetricCard
        label="Teams"
        value="12"
        change="Across workspace"
        trend="neutral"
        icon={BriefcaseBusiness}
        iconColor="bg-sky-50 text-sky-600"
      />
    </section>
  );
}

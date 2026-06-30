import { StatsCards } from "@/components/dashboard/stats-cards";
import { ConsultationsChart } from "@/components/dashboard/chart";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { FollowUpsTable } from "@/components/dashboard/follow-ups";
import { TodayAgenda } from "@/components/dashboard/agenda";

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">
      {/* KPI cards */}
      <StatsCards />

      {/* Chart + Activity */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ConsultationsChart />
        </div>
        <ActivityFeed />
      </div>

      {/* Follow-ups + Agenda */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FollowUpsTable />
        </div>
        <TodayAgenda />
      </div>
    </div>
  );
}

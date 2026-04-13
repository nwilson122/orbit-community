"use client"

import { useMemo } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { PageHeader } from "@/components/shared/page-header"
import { StatCard } from "@/components/charts/stat-card"
import { AreaChart } from "@/components/charts/area-chart"
import { DonutChart } from "@/components/charts/donut-chart"
import { DataTable } from "@/components/data/data-table"
import { ActivityFeed } from "@/components/data/activity-feed"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Download, RefreshCw, Calendar, TrendingUp, Users, FileText, Eye } from "lucide-react"
import {
  generateEngagementData,
  generateContentCalendar,
  generateSocialActivityFeed,
  FOLLOWERS_BY_PLATFORM,
  CONTENT_PERFORMANCE,
  HASHTAG_PERFORMANCE,
} from "@/lib/mock-data"
import { formatNumber, formatDate, formatRelativeTime } from "@/lib/utils"
import type { StatCard as StatCardType, ContentPost } from "@/types"
import { cn } from "@/lib/utils"

// ─── Social Media KPI Data ───────────────────────────────────────────────────

const SOCIAL_KPI_STATS: StatCardType[] = [
  {
    id: "followers",
    title: "Total Followers",
    value: "284K",
    rawValue: 284000,
    change: 12000,
    changeLabel: "+12K this month",
    icon: "Users",
    trend: "up",
    sparkline: [265000, 268000, 270000, 272000, 274000, 276000, 278000, 280000, 281000, 282000, 283000, 284000],
  },
  {
    id: "engagement",
    title: "Engagement Rate",
    value: "4.8%",
    rawValue: 4.8,
    change: 0.6,
    changeLabel: "+0.6% this month",
    icon: "TrendingUp",
    trend: "up",
    sparkline: [3.8, 3.9, 4.0, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.7, 4.8],
  },
  {
    id: "posts",
    title: "Posts This Week",
    value: "24",
    rawValue: 24,
    change: 4,
    changeLabel: "+4 from last week",
    icon: "FileText",
    trend: "up",
    sparkline: [18, 20, 19, 22, 21, 20, 24],
  },
  {
    id: "impressions",
    title: "Impressions",
    value: "1.2M",
    rawValue: 1200000,
    change: 180000,
    changeLabel: "+180K this month",
    icon: "Eye",
    trend: "up",
    sparkline: [980000, 1020000, 1050000, 1080000, 1100000, 1120000, 1140000, 1160000, 1180000, 1190000, 1195000, 1200000],
  },
]

// ─── Content Calendar table columns ──────────────────────────────────────────

const CONTENT_STATUS_STYLES: Record<ContentPost["status"], { label: string; className: string }> = {
  published: { label: "Published", className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" },
  scheduled: { label: "Scheduled", className: "bg-blue-500/10 text-blue-500 border-blue-500/20" },
  draft: { label: "Draft", className: "bg-amber-500/10 text-amber-500 border-amber-500/20" },
  failed: { label: "Failed", className: "bg-rose-500/10 text-rose-500 border-rose-500/20" },
}

const PLATFORM_STYLES: Record<string, { className: string }> = {
  Instagram: { className: "text-pink-600" },
  Twitter: { className: "text-blue-400" },
  LinkedIn: { className: "text-blue-600" },
  TikTok: { className: "text-gray-900" },
  YouTube: { className: "text-red-600" },
}

const contentColumns: ColumnDef<ContentPost>[] = [
  {
    accessorKey: "post",
    header: "Post",
    cell: ({ row }) => (
      <div className="max-w-[200px]">
        <div className="font-medium text-foreground text-xs truncate">{row.original.post}</div>
        <div className="text-[11px] text-muted-foreground capitalize">{row.original.type}</div>
      </div>
    ),
  },
  {
    accessorKey: "platform",
    header: "Platform",
    cell: ({ getValue }) => {
      const platform = String(getValue())
      const styles = PLATFORM_STYLES[platform] || { className: "" }
      return (
        <span className={cn("text-xs font-medium", styles.className)}>
          {platform}
        </span>
      )
    },
  },
  {
    accessorKey: "scheduled",
    header: "Scheduled",
    cell: ({ getValue }) => (
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatDate(String(getValue()))}
      </span>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => {
      const s = getValue() as ContentPost["status"]
      const cfg = CONTENT_STATUS_STYLES[s]
      return (
        <Badge variant="outline" className={cn("text-[10px] font-medium h-5 px-1.5 border", cfg.className)}>
          {cfg.label}
        </Badge>
      )
    },
  },
  {
    accessorKey: "engagement",
    header: "Engagement",
    cell: ({ getValue }) => (
      <span className="font-mono font-medium tabular-nums text-xs">
        {formatNumber(Number(getValue()))}
      </span>
    ),
  },
  {
    accessorKey: "reach",
    header: "Reach",
    cell: ({ getValue }) => (
      <span className="font-mono font-medium tabular-nums text-xs">
        {formatNumber(Number(getValue()))}
      </span>
    ),
  },
]

// ─── Orbit Social Media Dashboard ────────────────────────────────────────────

export default function DashboardPage() {
  const engagementData = useMemo(() => generateEngagementData(), [])
  const contentCalendar = useMemo(() => generateContentCalendar(25), [])
  const socialActivity = useMemo(() => generateSocialActivityFeed(12), [])
  const totalFollowers = FOLLOWERS_BY_PLATFORM.reduce((s, d) => s + d.value, 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orbit — Social Media Dashboard"
        description="Monitor your social media performance across all platforms in real-time."
      >
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          <Calendar className="size-3.5" />
          Last 30 days
        </Button>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
          <Download className="size-3.5" />
          Export
        </Button>
        <Button size="sm" className="h-8 gap-1.5 text-xs">
          <RefreshCw className="size-3.5" />
          Refresh
        </Button>
      </PageHeader>

      {/* ── Row 1: Social KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {SOCIAL_KPI_STATS.map((stat, i) => (
          <StatCard key={stat.id} stat={stat} animationDelay={i * 80} />
        ))}
      </div>

      {/* ── Row 2: Engagement Chart + Followers by Platform ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Engagement Over Time */}
        <Card className="lg:col-span-2 border-border/60 animate-fade-in-up delay-300">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-sm font-semibold">Engagement Over Time</CardTitle>
                <CardDescription className="text-xs mt-0.5">Likes, comments, and shares across all platforms (30 days)</CardDescription>
              </div>
              <Tabs defaultValue="all" className="shrink-0">
                <TabsList className="h-7 p-0.5">
                  <TabsTrigger value="all" className="text-[11px] h-6 px-2.5">All</TabsTrigger>
                  <TabsTrigger value="instagram" className="text-[11px] h-6 px-2.5">Instagram</TabsTrigger>
                  <TabsTrigger value="twitter" className="text-[11px] h-6 px-2.5">Twitter</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="pt-2 pb-4 pr-2">
            <AreaChart
              data={engagementData}
              xKey="date"
              series={[
                { key: "likes", name: "Likes", color: "#ef4444" },
                { key: "comments", name: "Comments", color: "#3b82f6" },
                { key: "shares", name: "Shares", color: "#10b981" },
              ]}
              height={260}
              formatY={(v) => `${(v / 1000).toFixed(0)}K`}
              formatTooltip={(v) => formatNumber(v)}
            />
          </CardContent>
        </Card>

        {/* Followers by Platform Donut */}
        <Card className="border-border/60 animate-fade-in-up delay-400">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Followers by Platform</CardTitle>
            <CardDescription className="text-xs">
              {formatNumber(totalFollowers)} total followers
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 pb-4">
            <DonutChart
              data={FOLLOWERS_BY_PLATFORM}
              height={200}
              innerRadius={65}
              outerRadius={90}
              formatValue={(v) => formatNumber(v)}
              centerValue={formatNumber(totalFollowers)}
              centerLabel="Total"
            />
          </CardContent>
        </Card>
      </div>

      {/* ── Row 3: Content Calendar + Activity ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Content Calendar Table */}
        <Card className="lg:col-span-2 border-border/60 animate-fade-in-up delay-400">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Content Calendar</CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Scheduled and published content across all platforms
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground">
                View all
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <DataTable
              columns={contentColumns}
              data={contentCalendar}
              searchKey="post"
              searchPlaceholder="Search posts..."
            />
          </CardContent>
        </Card>

        {/* Social Activity Feed */}
        <Card className="border-border/60 animate-fade-in-up delay-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Activity</CardTitle>
              <span className="text-[10px] font-medium text-muted-foreground bg-muted rounded-full px-2 py-0.5">
                Live
              </span>
            </div>
            <CardDescription className="text-xs">Recent social media events</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <ActivityFeed items={socialActivity} />
          </CardContent>
        </Card>
      </div>

      {/* ── Row 4: Analytics Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Content Performance */}
        <Card className="border-border/60 animate-fade-in-up delay-600">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Content Performance</CardTitle>
            <CardDescription className="text-xs">Engagement by content type</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {CONTENT_PERFORMANCE.map((item) => (
                <div key={item.type} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-xs font-medium text-foreground">{item.type}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono font-medium text-foreground">
                      {item.avgEngagement}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {item.posts} posts
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Hashtag Performance */}
        <Card className="border-border/60 animate-fade-in-up delay-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Top Hashtags</CardTitle>
            <CardDescription className="text-xs">Most engaging hashtags</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {HASHTAG_PERFORMANCE.map((tag) => (
                <div key={tag.tag} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-blue-600">{tag.tag}</span>
                    <span className="text-[10px] text-muted-foreground">({tag.uses})</span>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-mono font-medium text-foreground">
                      {tag.avgEngagement}%
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {formatNumber(tag.reach)} reach
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Best Posting Times Preview */}
        <Card className="border-border/60 animate-fade-in-up delay-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Best Posting Times</CardTitle>
            <CardDescription className="text-xs">Optimal engagement windows</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <div>
                  <div className="text-xs font-medium text-foreground">Monday 2PM</div>
                  <div className="text-[10px] text-muted-foreground">Highest engagement</div>
                </div>
                <div className="text-xs font-mono font-medium text-emerald-600">8.4%</div>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <div>
                  <div className="text-xs font-medium text-foreground">Wednesday 6PM</div>
                  <div className="text-[10px] text-muted-foreground">Peak activity</div>
                </div>
                <div className="text-xs font-mono font-medium text-emerald-600">7.8%</div>
              </div>
              <div className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                <div>
                  <div className="text-xs font-medium text-foreground">Friday 11AM</div>
                  <div className="text-[10px] text-muted-foreground">Good reach</div>
                </div>
                <div className="text-xs font-mono font-medium text-blue-600">7.2%</div>
              </div>
              <Button variant="ghost" size="sm" className="w-full h-7 text-xs">
                View full heatmap
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

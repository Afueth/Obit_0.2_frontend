/*
 Created on 12-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

"use client";

import { useEffect, useState } from "react";
import {
  fetchRecentStories,
  fetchDashboardSummary
} from "@/api/dashboard/fetch_dashboardData";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  BarChart, Bar, CartesianGrid, XAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export default function AdminDashboard({ userId }) {
  const [stats, setStats] = useState({
    totalStories: 0,
    pendingStories: 0,
    archivedStories: 0,
    totalUsers: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [recentStories, setRecentStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const COLORS = ["#10B981", "#FBBF24", "#EF4444"];

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const summary = await fetchDashboardSummary();
        const recent = await fetchRecentStories(userId);

        setStats(summary);
        setChartData(
          summary.chartData.map(item => ({
            month: item.month,
            stories: item.approved + item.pending + item.rejected
          }))
        );
        setPieData(summary.statusDistribution);
        setRecentStories(recent);
      } catch (err) {
        console.error("Dashboard load failed:", err);
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      loadDashboardData();
    }
  }, [userId]);
  const statusMap = {
    1: { label: "Active", variant: "success" },
    2: { label: "Inactive", variant: "secondary" },
    3: { label: "Approval Pending", variant: "warning" },
    4: { label: "Approved", variant: "success" },
    5: { label: "Draft", variant: "secondary" },
    6: { label: "Photo Pending", variant: "warning" },
    7: { label: "Photo Added", variant: "success" },
    8: { label: "Archived", variant: "secondary" },
    9: { label: "Deleted", variant: "destructive" },
  };
  

  return (
    <div className="container mx-auto p-6">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 transition-all duration-300 transform hover:scale-95">
          <CardHeader>
            <CardTitle className="text-lg text-gray-700">Total Stories</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-blue-800">{stats.totalStories}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 transition-all duration-300 transform hover:scale-95">
          <CardHeader>
            <CardTitle className="text-lg text-gray-700">Pending Stories</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-yellow-800">{stats.pendingStories}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-green-50 to-green-100 transition-all duration-300 transform hover:scale-95">
          <CardHeader>
            <CardTitle className="text-lg text-gray-700">Archived Stories</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-green-800">{stats.archivedStories}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 transition-all duration-300 transform hover:scale-95">
          <CardHeader>
            <CardTitle className="text-lg text-gray-700">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold text-purple-800">{stats.totalUsers}</p>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6" />

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold mb-4">Story Trends Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" stroke="#6B7280" />
                <Bar
                  dataKey="stories"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  barSize={50}
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      className="transition-all duration-300 transform origin-bottom hover:scale-y-110"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold mb-4">Story Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                  label
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      className="transition-all duration-300 transform hover:scale-105"
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) =>
                    active && payload && payload.length ? (
                      <ChartTooltip>
                        <ChartTooltipContent className="p-2 rounded bg-gray-900 text-white">
                          <p className="text-sm">{payload[0].payload.name}</p>
                          <p className="text-lg font-bold">{payload[0].value}%</p>
                        </ChartTooltipContent>
                      </ChartTooltip>
                    ) : null
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-6" />

      {/* Recent Stories Table */}
      <h2 className="text-2xl font-bold mb-4">Recent Stories</h2>
      <Card className="border-none shadow-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="font-bold">Name</TableHead>
              <TableHead className="font-bold">Status</TableHead>
              <TableHead className="font-bold">Phone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
  {loading ? (
    <TableRow>
      <TableCell colSpan={3} className="text-center py-4">
        Loading...
      </TableCell>
    </TableRow>
  ) : recentStories.length === 0 ? (
    <TableRow>
      <TableCell colSpan={3} className="text-center py-4">
        No stories found.
      </TableCell>
    </TableRow>
  ) : (
    recentStories.map((story, idx) => (
      <TableRow key={idx} className="hover:bg-gray-50 transition">
        <TableCell className="font-medium">
          {story.formdata?.name || "—"}
        </TableCell>
        <TableCell>
          <Badge variant={statusMap[story.status]?.variant || "outline"}>
            {statusMap[story.status]?.label || "Unknown"}
          </Badge>
        </TableCell>
        <TableCell>
          {story.formdata?.phone || "—"}
        </TableCell>
      </TableRow>
    ))
  )}
</TableBody>


        </Table>
      </Card>
    </div>
  );
}

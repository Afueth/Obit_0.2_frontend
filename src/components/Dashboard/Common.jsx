/*
 Created on 12-02-2025
 Project: frontend
 Author: Afueth Thomas
*/

"use client";

import { useEffect, useState } from "react";
import {
  Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  fetchRecentStories,
  fetchDashboardSummary
} from "@/api/dashboard/fetch_dashboardData";

export default function UserDashboard({ userId }) {
  const [userStats, setUserStats] = useState({
    totalSubmissions: 0,
    pendingStories: 0,
    approvedStories: 0,
    rejectedStories: 0,
  });
  const [userStories, setUserStories] = useState([]);
  const [loading, setLoading] = useState(true);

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
  

  useEffect(() => {
    async function loadUserDashboardData() {
      try {
        const [summary, stories] = await Promise.all([
          fetchDashboardSummary(),
          fetchRecentStories(userId)
        ]);

        const approved = summary.statusDistribution.find(item => item.name === "Approved")?.value || 0;
        const rejected = summary.statusDistribution.find(item => item.name === "Pending")?.value || 0;

        setUserStats({
          totalSubmissions: summary.totalStories,
          pendingStories: summary.pendingStories,
          approvedStories: approved,
          rejectedStories: rejected,
        });

        setUserStories(stories);
      } catch (error) {
        console.error("Error loading user dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    if (userId) {
      loadUserDashboardData();
    }
  }, [userId]);

  return (
    <div className="container mx-auto p-6">

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        {[ 
          { label: "Total Submissions", value: userStats.totalSubmissions, color: "text-blue-800", bg: "from-blue-100 to-blue-200" },
          { label: "Pending Stories", value: userStats.pendingStories, color: "text-yellow-800", bg: "from-yellow-100 to-yellow-200" },
          { label: "Approved Stories", value: userStats.approvedStories, color: "text-green-800", bg: "from-green-100 to-green-200" },
          { label: "Rejected Stories", value: userStats.rejectedStories, color: "text-red-800", bg: "from-red-100 to-red-200" },
        ].map((item, idx) => (
          <Card key={idx} className={`bg-gradient-to-r ${item.bg} transition-all duration-300 transform hover:scale-95`}>
            <CardHeader>
              <CardTitle className="text-lg text-gray-700">{item.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-semibold ${item.color}`}>{item.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Separator className="my-6" />

      {/* Recent Stories Table */}
      <h2 className="text-2xl font-bold mb-4">Recent Stories</h2>
      <Card className="border-none shadow-lg">
        <CardContent>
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
  ) : userStories.length === 0 ? (
    <TableRow>
      <TableCell colSpan={3} className="text-center py-4">
        No stories found.
      </TableCell>
    </TableRow>
  ) : (
    userStories.map((story, idx) => (
      <TableRow key={idx} className="hover:bg-gray-50 transition">
        <TableCell className="font-medium">{story.formdata?.name || "—"}</TableCell>
        <TableCell>
          <Badge variant={statusMap[story.status]?.variant || "outline"}>
            {statusMap[story.status]?.label || "Unknown"}
          </Badge>
        </TableCell>
        <TableCell>{story.formdata?.phone || "—"}</TableCell>
      </TableRow>
    ))
  )}
</TableBody>

          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
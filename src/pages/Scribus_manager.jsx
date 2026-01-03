/*
 Created on 03-02-2025
 Project: frontend
 Author: Afueth Thomas
 (Workers-only RabbitMQ / PageFlow management console + Hosts view)
*/

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  ActivityIcon,
  RefreshCwIcon,
  ServerIcon,
  GitGraphIcon,
  MonitorIcon,
  Trash2Icon,
} from "lucide-react";

import { Separator } from "@/components/ui/separator.jsx";
import { toast } from "@/hooks/use-toast.jsx";

import getWorkers from "@/api/Scribus_Manager/getWorkers.jsx";
import start_xdvc from "@/api/Scribus_Manager/start_xdvc.jsx";
import axios from "axios";
import { API_BASE_URL } from "@/configs/config";

// ⚠️ Adjust this to your real XDVC port if different
const DEFAULT_XDVC_PORT = 8080;

// Single queue name used everywhere
const PAGEFLOW_QUEUE = "pageflow_jobs";

// ⚠️ IMPORTANT: list all Scribus hosts you want to always display
const SCRIBUS_HOSTS = [
  "172.30.0.153",
  "172.30.0.154",
];

export default function ScribusManager() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(null);

  const loadWorkers = async (showToast = false) => {
    try {
      setLoading(true);

      // We always use the single PageFlow queue
      const data = await getWorkers(PAGEFLOW_QUEUE);

      // API already returns only currently active workers (based on heartbeat)
      setWorkers(Array.isArray(data) ? data : []);
      setLastRefresh(new Date());

      if (showToast) {
        toast({
          title: "Workers refreshed",
          description: `Loaded ${
            Array.isArray(data) ? data.length : 0
          } workers for queue "${PAGEFLOW_QUEUE}".`,
        });
      }
    } catch (err) {
      console.error("Failed to load workers:", err);
      toast({
        title: "Error",
        description: "Failed to load workers list.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Clear all tasks from RabbitMQ queue (pageflow_jobs only)
  const clearAllTasks = async () => {
    try {
      setLoading(true);
      const url = `${API_BASE_URL}/api/scribus-workers/clear-all`;
      const res = await axios.post(url, {}, { timeout: 15000 });

      if (res.data?.success) {
        const cleared = res.data.cleared || {};
        toast({
          title: "Queue cleared",
          description: `pageflow_jobs: ${cleared.pageflow_jobs ?? 0}`,
        });
      } else {
        throw new Error(res.data?.error || "Failed to clear queue");
      }

      // reload workers after clearing
      await loadWorkers(false);
    } catch (err) {
      console.error("Failed to clear tasks:", err);
      toast({
        title: "Error clearing tasks",
        description: err.message || "Unknown error while clearing tasks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Initial load + polling every 5s
  useEffect(() => {
    loadWorkers(false);

    const id = setInterval(() => loadWorkers(false), 5000);
    return () => clearInterval(id);
  }, []);

  const getStatusBadgeClasses = (status, is_online) => {
    if (!is_online || status === "offline") {
      return "bg-red-100 text-red-700 border border-red-200";
    }
    if (status === "busy") {
      return "bg-orange-100 text-orange-700 border border-orange-200";
    }
    if (status === "failed") {
      return "bg-red-100 text-red-700 border border-red-200";
    }
    // idle / default
    return "bg-green-100 text-green-700 border border-green-200";
  };

  const formatDateTime = (dtString) => {
    if (!dtString) return "-";
    try {
      const d = new Date(dtString);
      if (Number.isNaN(d.getTime())) return dtString;
      return d.toLocaleString();
    } catch {
      return dtString;
    }
  };

  // Helper: simple "online" detection from last_heartbeat (< 60s)
  const isOnline = (lastHeartbeat) => {
    if (!lastHeartbeat) return false;
    const dt = new Date(lastHeartbeat);
    if (Number.isNaN(dt.getTime())) return false;
    return Date.now() - dt.getTime() < 60_000;
  };

  // -------- Hosts aggregation from workers + known hosts --------
  // Start with all known hosts (always visible)
  const hostSummaries = SCRIBUS_HOSTS.reduce((acc, host) => {
    acc[host] = {
      host,
      workers: [],
      busyCount: 0,
      idleCount: 0,
      currentJobs: [],
    };
    return acc;
  }, {});

  // Overlay with live workers data
  workers.forEach((w) => {
    const host = w.host || "unknown";
    if (!hostSummaries[host]) {
      hostSummaries[host] = {
        host,
        workers: [],
        busyCount: 0,
        idleCount: 0,
        currentJobs: [],
      };
    }
    hostSummaries[host].workers.push(w.worker_id);
    if (w.status === "busy") hostSummaries[host].busyCount += 1;
    if (w.status === "idle") hostSummaries[host].idleCount += 1;
    if (w.current_job_id) hostSummaries[host].currentJobs.push(w.current_job_id);
  });

  const getHostStatus = (summary) => {
    if (!summary) return "offline";
    if (summary.busyCount > 0) return "busy";
    if (summary.idleCount > 0) return "idle";
    // Host known but no active workers => offline
    return "offline";
  };

  const getHostStatusBadgeClasses = (status) => {
    if (status === "busy") {
      return "bg-orange-100 text-orange-700 border border-orange-200";
    }
    if (status === "offline") {
      return "bg-red-100 text-red-700 border border-red-200";
    }
    if (status === "idle") {
      return "bg-green-100 text-green-700 border border-green-200";
    }
    return "bg-slate-100 text-slate-700 border border-slate-200";
  };

  const handleHostTerminal = async (host) => {
    try {
      const xdvc_url = await start_xdvc(host, DEFAULT_XDVC_PORT);
      if (!xdvc_url || !xdvc_url.xdvc_url) {
        throw new Error("Invalid XDVC URL response");
      }
      window.open(xdvc_url.xdvc_url, "_blank");
    } catch (err) {
      console.error("Failed to open host terminal:", err);
      toast({
        title: "Error",
        description: err.message || `Failed to open terminal for host ${host}`,
        variant: "destructive",
      });
    }
  };

  // Build ordered list of hosts to display:
  // 1) known hosts in SCRIBUS_HOSTS, 2) any extra hosts discovered from workers
  const extraHosts = Object.keys(hostSummaries).filter(
    (h) => !SCRIBUS_HOSTS.includes(h)
  );
  const allHostsInOrder = [...SCRIBUS_HOSTS, ...extraHosts];

  return (
    <div className="w-full h-full flex flex-col gap-2">
      <Card className="w-full">
        <CardContent className="flex flex-col gap-4 mt-3">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-5 w-5 text-primary" />
              <span className="text-lg font-semibold">
                Scribus Workers - Heart Beat
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-muted-foreground">
              {/* Queue label (single queue) */}
              <div className="flex items-center gap-1">
                <span className="mr-1">Queue:</span>
                <span className="inline-flex items-center px-2 py-1 rounded-md bg-muted border text-[11px] font-semibold">
                  PageFlow ({PAGEFLOW_QUEUE})
                </span>
              </div>

              <div className="flex items-center gap-2">
                {lastRefresh && (
                  <span>
                    Last refresh: {lastRefresh.toLocaleTimeString()}
                  </span>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => loadWorkers(true)}
                  disabled={loading}
                  className="flex items-center gap-1"
                >
                  <RefreshCwIcon
                    className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={clearAllTasks}
                  disabled={loading}
                  className="flex items-center gap-1"
                >
                  <Trash2Icon className="h-4 w-4" />
                  Clear All Tasks
                </Button>
              </div>
            </div>
          </div>

          <Separator />

          {/* ================== HOSTS SECTION ================== */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
              <ServerIcon className="h-4 w-4 text-primary" />
              <span className="font-semibold text-base">Scribus Hosts</span>
            </div>

            <Table className="w-full">
              <TableHeader>
                <TableRow>
                  <TableHead className="font-bold">Host</TableHead>
                  <TableHead className="font-bold text-center">Status</TableHead>
                  <TableHead className="font-bold text-center">Workers</TableHead>
                  <TableHead className="font-bold text-center">
                    Current Jobs
                  </TableHead>
                  <TableHead className="font-bold text-center">
                    Terminal
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allHostsInOrder.length > 0 ? (
                  allHostsInOrder.map((host) => {
                    const summary = hostSummaries[host];
                    const hostStatus = getHostStatus(summary);
                    const jobsLabel =
                      summary && summary.currentJobs.length > 0
                        ? summary.currentJobs.join(", ")
                        : "-";
                    const workerCount = summary ? summary.workers.length : 0;

                    return (
                      <TableRow key={host}>
                        <TableCell className="text-xs sm:text-sm">
                          <span className="inline-flex items-center gap-1">
                            <ServerIcon className="h-3 w-3" />
                            {host}
                          </span>
                        </TableCell>
                        <TableCell className="text-center text-xs sm:text-sm">
                          <span
                            className={
                              "inline-flex px-2 py-1 rounded-full text-[11px] font-semibold " +
                              getHostStatusBadgeClasses(hostStatus)
                            }
                          >
                            {hostStatus.charAt(0).toUpperCase() +
                              hostStatus.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell className="text-center text-xs sm:text-sm">
                          {workerCount}
                        </TableCell>
                        <TableCell className="text-center text-[11px] sm:text-xs">
                          {jobsLabel}
                        </TableCell>
                        <TableCell className="text-center text-xs sm:text-sm">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={hostStatus === "offline"}
                            onClick={() => handleHostTerminal(host)}
                            className="flex items-center gap-1"
                          >
                            <MonitorIcon className="h-3 w-3" />
                            Terminal
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      No hosts configured.
                      <div className="mt-1 text-xs text-muted-foreground">
                        Please configure <code>SCRIBUS_HOSTS</code> in
                        ScribusManager.jsx.
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <Separator />

          {/* ================== WORKERS TABLE ================== */}
          <Table className="w-full">
            <TableHeader>
              <TableRow>
                <TableHead className="font-bold">Worker ID</TableHead>
                <TableHead className="font-bold text-center">Host</TableHead>
                <TableHead className="font-bold text-center">Queue</TableHead>
                <TableHead className="font-bold text-center">Status</TableHead>
                <TableHead className="font-bold text-center">
                  Current Job
                </TableHead>
                <TableHead className="font-bold text-center">
                  Last Heartbeat
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workers.length > 0 ? (
                workers.map((w) => {
                  const online = isOnline(w.last_heartbeat);
                  return (
                    <TableRow key={w.worker_id}>
                      <TableCell className="text-xs sm:text-sm">
                        <div className="flex flex-col">
                          <span className="font-mono break-all">
                            {w.worker_id}
                          </span>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-1">
                            <GitGraphIcon className="h-3 w-3" />
                            ID #{w.id ?? "-"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-xs sm:text-sm">
                        <span className="inline-flex items-center gap-1">
                          <ServerIcon className="h-3 w-3" />
                          {w.host}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-xs sm:text-sm">
                        <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                          {w.queue_name}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-xs sm:text-sm">
                        <span
                          className={
                            "inline-flex px-2 py-1 rounded-full text-[11px] font-semibold " +
                            getStatusBadgeClasses(w.status, online)
                          }
                        >
                          {w.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-xs sm:text-sm">
                        {w.current_job_id ? (
                          <span className="font-mono break-all">
                            {w.current_job_id}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center text-[11px] sm:text-xs">
                        {formatDateTime(w.last_heartbeat)}
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-4">
                    No workers currently active.
                    <div className="mt-1 text-xs text-muted-foreground">
                      Start your PageFlow worker scripts on Scribus servers to
                      see them here.
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

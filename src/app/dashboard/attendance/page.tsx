"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ClipboardCheck, 
  History,
  PlusCircle,
  Download,
  Loader2,
  ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { useCollection, useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where } from "firebase/firestore";

export default function AttendanceDashboard() {
  const { user, loading: loadingUser } = useUser();
  const db = useFirestore();

  const attendanceQuery = useMemoFirebase(() => {
    // CRITICAL: Ensure schoolId is present before querying to satisfy non-recursive rules
    if (!db || !user?.schoolId || !user?.role || !user?.uid) return null;
    
    const baseRef = collection(db, "schools", user.schoolId, "attendance");
    
    // Scoped queries for Students and Parents
    if (user.role === 'Student') {
      return query(baseRef, where("studentId", "==", user.uid), orderBy("timestamp", "desc"), limit(100));
    }
    if (user.role === 'Parent' && user.linkedStudentId) {
      return query(baseRef, where("studentId", "==", user.linkedStudentId), orderBy("timestamp", "desc"), limit(100));
    }
    
    // Staff see all recent logs
    return query(baseRef, orderBy("timestamp", "desc"), limit(100));
  }, [db, user?.schoolId, user?.uid, user?.role, user?.linkedStudentId]);

  const { data: logs, loading: loadingLogs, error } = useCollection(attendanceQuery);

  const stats = React.useMemo(() => {
    if (!logs?.length) return { percentage: "N/A", present: 0, absent: 0, total: 0 };
    const present = logs.filter(l => l.status === 'present').length;
    const absent = logs.filter(l => l.status === 'absent').length;
    const percentage = ((present / logs.length) * 100).toFixed(0) + "%";
    return { percentage, present, absent, total: logs.length };
  }, [logs]);

  const canMark = ['SuperAdmin', 'SchoolAdmin', 'Teacher', 'Principal'].includes(user?.role || '');

  if (loadingUser) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Synchronizing Attendance Registry...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
        <div className="h-20 w-20 rounded-3xl bg-destructive/10 flex items-center justify-center text-destructive">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <div>
          <h2 className="text-2xl font-headline font-bold text-slate-900">Access Sync Issue</h2>
          <p className="text-muted-foreground max-w-md mx-auto mt-2">
            Error: <code>{error.code}</code>. Ensure your institutional profile is fully initialized or refresh the portal.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()} className="rounded-xl font-bold">Retry Sync</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold tracking-tight">Attendance Center</h1>
          <p className="text-muted-foreground text-lg">
            Presence history and institutional attendance analytics.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-11 rounded-xl font-bold">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          {canMark && (
            <Button className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold" asChild>
              <Link href="/dashboard/attendance/mark">
                <PlusCircle className="h-4 w-4 mr-2" />
                Mark Attendance
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Presence Pulse</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.percentage}</div>
            <div className="mt-2 flex items-center gap-2 text-xs font-bold text-slate-400 uppercase">
              {stats.total > 0 ? `${stats.total} entries recorded` : "Awaiting data"}
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Total Present</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.present}</div>
            <p className="mt-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Verified logs</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-primary text-primary-foreground rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Last Record</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {logs?.[0]?.date ? new Date(logs[0].date).toLocaleDateString([], { day: '2-digit', month: 'short' }) : 'N/A'}
            </div>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest opacity-70">Status: Real-time</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl border-l-4 border-destructive">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-destructive">Absence Count</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.absent}</div>
            <div className="mt-2 text-xs font-bold text-slate-400">
              Institutional window
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between border-b">
          <div>
            <CardTitle>Attendance History</CardTitle>
            <CardDescription>Comprehensive log of tracked presence across the current term.</CardDescription>
          </div>
          <History className="h-5 w-5 text-muted-foreground" />
        </CardHeader>
        <CardContent className="p-0">
          {loadingLogs ? (
            <div className="py-20 text-center text-muted-foreground animate-pulse font-bold uppercase tracking-widest text-xs">
              Consulting Registry...
            </div>
          ) : logs?.length === 0 ? (
            <div className="py-20 text-center text-muted-foreground">
              <ClipboardCheck className="h-12 w-12 mx-auto mb-4 opacity-10" />
              <p className="font-bold uppercase tracking-widest text-xs">No records found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/30">
                  <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-left">
                    <th className="px-8 py-4">Student Entity</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Registrar</th>
                    <th className="px-8 text-right">Sync Time</th>
                  </tr>
                </thead>
                <tbody>
                  {logs?.map((log: any) => (
                    <tr key={log.id} className="border-b border-muted/50 hover:bg-muted/10 transition-colors">
                      <td className="px-8 py-4">
                        <div>
                          <p className="font-bold text-sm">{log.studentName}</p>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{log.class}</p>
                        </div>
                      </td>
                      <td className="text-sm font-medium">{log.date}</td>
                      <td>
                        <Badge 
                          className={`text-[9px] uppercase tracking-widest font-bold border-none ${
                            log.status === 'present' ? 'bg-green-100 text-green-700' : 
                            log.status === 'absent' ? 'bg-destructive/10 text-destructive' : 
                            'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {log.status}
                        </Badge>
                      </td>
                      <td className="text-[11px] font-bold text-muted-foreground">{log.markedBy}</td>
                      <td className="px-8 text-right text-[10px] font-bold text-muted-foreground">
                        {log.timestamp?.toDate ? new Date(log.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  ClipboardCheck, 
  MessageSquare, 
  Clock, 
  PlusCircle, 
  CheckCircle2,
  Plus,
  ArrowRight,
  AlertCircle,
  FileText,
  UserCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, limit, where } from "firebase/firestore";

export function TeacherDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const studentsQuery = React.useMemo(() => 
    db && user?.schoolId ? query(
      collection(db, "schools", user.schoolId, "students"), 
      where("status", "==", "At Risk"),
      limit(5)
    ) : null,
  [db, user?.schoolId]);

  const { data: atRiskStudents, loading: loadingRisk } = useCollection(studentsQuery);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-headline font-bold tracking-tighter text-slate-900">Classroom <span className="text-primary italic">Terminal</span></h1>
          <p className="text-slate-500 text-xl font-medium">Empowering educators with real-time record management and outcome tracking.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button className="h-12 px-8 rounded-2xl bg-primary shadow-2xl shadow-primary/30 font-bold" asChild>
            <Link href="/dashboard/attendance/mark"><ClipboardCheck className="h-4 w-4 mr-2" /> Mark Attendance</Link>
          </Button>
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 font-bold hover:shadow-xl transition-all" asChild>
            <Link href="/dashboard/homework/create"><Plus className="h-4 w-4 mr-2" /> Assign Tasks</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          { label: "Today's Status", val: "Live", sub: "Class sessions active", icon: Clock, color: "text-white", bg: "bg-gradient-to-br from-primary to-secondary" },
          { label: "Attendance", val: "Marked", sub: "Daily logs synced", icon: ClipboardCheck, color: "text-amber-600", bg: "bg-white" },
          { label: "Messages", val: "All Clear", sub: "No unread alerts", icon: MessageSquare, color: "text-blue-600", bg: "bg-white" },
        ].map((stat, i) => (
          <Card key={i} className={`border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden bg-white`}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-8">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center bg-slate-50`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <Badge variant="outline" className={`border-none font-bold uppercase tracking-widest text-[8px] px-3 py-1 bg-slate-50 text-slate-400`}>Real-time</Badge>
              </div>
              <div className="space-y-1">
                <p className={`text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400`}>{stat.label}</p>
                <p className={`text-3xl font-headline font-bold tracking-tight text-slate-900`}>{stat.val}</p>
                <p className={`text-[11px] font-bold text-slate-500`}>{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
          <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
            <CardTitle className="text-2xl font-headline font-bold">Today's Roster</CardTitle>
            <Clock className="h-6 w-6 text-slate-400" />
          </CardHeader>
          <CardContent className="p-10 flex flex-col items-center justify-center text-center">
            <div className="h-20 w-20 rounded-full bg-slate-50 flex items-center justify-center mb-4">
              <BookOpen className="h-8 w-8 text-slate-200" />
            </div>
            <h3 className="font-bold text-slate-900">No active classes found</h3>
            <p className="text-sm text-slate-400 mt-1">Configure your weekly timetable to view daily logs.</p>
            <Button variant="link" className="mt-4 font-bold text-primary" asChild>
              <Link href="/dashboard/timetable">Go to Timetable</Link>
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
            <CardHeader className="p-10 bg-slate-50 border-b border-slate-100">
              <CardTitle className="text-2xl font-headline font-bold flex items-center gap-3">
                <FileText className="h-7 w-7 text-slate-900" /> Academic Suite
              </CardTitle>
              <CardDescription className="text-base">Standard portal tools for classroom administration.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 grid gap-6">
              {[
                { title: "Manual Homework Architect", sub: "Task Management", icon: PlusCircle, color: "text-primary", href: "/dashboard/homework/create" },
                { title: "Question Paper Drafter", sub: "Assessment Entry", icon: BookOpen, color: "text-secondary", href: "/dashboard/grades/exams" },
                { title: "Report Card Registry", sub: "Result Certified", icon: CheckCircle2, color: "text-emerald-500", href: "/dashboard/grades" },
              ].map((tool, i) => (
                <Button key={i} variant="outline" className="h-20 justify-between px-8 bg-white hover:bg-slate-50 border-slate-100 shadow-sm rounded-3xl group transition-all" asChild>
                  <Link href={tool.href}>
                    <div className="flex flex-col items-start space-y-1">
                      <span className="font-bold text-lg text-slate-900">{tool.title}</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.1em]">{tool.sub}</span>
                    </div>
                    <tool.icon className={`h-6 w-6 ${tool.color} group-hover:scale-110 transition-transform`} />
                  </Link>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white p-10 space-y-8">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-headline font-bold">Student Monitoring</CardTitle>
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <div className="space-y-4">
              {loadingRisk ? (
                <div className="py-10 animate-pulse bg-muted rounded-2xl" />
              ) : atRiskStudents?.length ? (
                atRiskStudents.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between p-5 rounded-[2rem] bg-destructive/5 group hover:bg-destructive/10 transition-all border border-destructive/10">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-2xl bg-white border border-destructive/20 flex items-center justify-center font-bold text-destructive">
                        {s.firstName[0]}
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-900">{s.firstName} {s.lastName}</p>
                        <p className="text-[10px] font-bold text-destructive uppercase tracking-widest">Attendance Critical: {s.attendanceRate}%</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-xl" asChild>
                      <Link href={`/dashboard/students/${s.id}`}>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center bg-emerald-50/50 rounded-2xl border border-emerald-100">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
                  <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">No Critical Alerts Found</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
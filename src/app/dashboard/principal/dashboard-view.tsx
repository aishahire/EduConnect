"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  TrendingUp, 
  GraduationCap, 
  DollarSign, 
  Megaphone,
  ArrowUpRight,
  Target,
  ShieldCheck,
  Loader2,
  FileText
} from "lucide-react";
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  AreaChart,
  Area
} from "recharts";
import { useCollection, useUser, useFirestore } from "@/firebase";
import { collection, query, limit, orderBy } from "firebase/firestore";

export function PrincipalDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const studentsQ = React.useMemo(() => 
    db && user?.schoolId ? query(collection(db, "schools", user.schoolId, "students"), limit(1000)) : null, 
  [db, user?.schoolId]);

  const teachersQ = React.useMemo(() => 
    db && user?.schoolId ? query(collection(db, "schools", user.schoolId, "teachers"), limit(200)) : null,
  [db, user?.schoolId]);

  const announcementsQ = React.useMemo(() => 
    db && user?.schoolId ? query(collection(db, "schools", user.schoolId, "announcements"), orderBy("timestamp", "desc"), limit(5)) : null,
  [db, user?.schoolId]);

  const feesQ = React.useMemo(() => 
    db && user?.schoolId ? query(collection(db, "schools", user.schoolId, "fees"), limit(1000)) : null,
  [db, user?.schoolId]);

  const { data: students, loading: loadingStudents } = useCollection(studentsQ);
  const { data: teachers, loading: loadingTeachers } = useCollection(teachersQ);
  const { data: announcements } = useCollection(announcementsQ);
  const { data: fees } = useCollection(feesQ);

  const totalRevenue = React.useMemo(() => {
    if (!fees) return 0;
    return fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + (f.amount || 0), 0);
  }, [fees]);

  const stats = [
    { label: "Enrollment", val: loadingStudents ? "..." : students?.length || 0, icon: Users, color: "text-blue-600", trend: "Live", bg: "bg-blue-50" },
    { label: "Faculty", val: loadingTeachers ? "..." : teachers?.length || 0, icon: GraduationCap, color: "text-purple-600", trend: "Active", bg: "bg-purple-50" },
    { label: "Revenue", val: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-emerald-600", trend: "Real-time", bg: "bg-emerald-50" },
    { label: "Health Score", val: students?.length ? "High" : "N/A", icon: Target, color: "text-amber-600", trend: "Syncing", bg: "bg-amber-50" },
  ];

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-headline font-bold tracking-tighter text-slate-900">Institutional <span className="text-primary italic">Overview</span></h1>
          <p className="text-slate-500 text-xl font-medium">Global institutional health, compliance, and academic trajectory.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 font-bold hover:bg-white hover:shadow-lg transition-all">
            Export Report
          </Button>
          <Button className="h-12 px-8 rounded-2xl bg-slate-900 text-white shadow-2xl shadow-slate-900/30 font-bold">
            System Configuration
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] bg-white overflow-hidden group hover:scale-[1.02] transition-all duration-500">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className={`${stat.bg} ${stat.color} h-14 w-14 rounded-3xl flex items-center justify-center group-hover:rotate-6 transition-transform`}>
                  <stat.icon className="h-7 w-7" />
                </div>
                <Badge variant="secondary" className="bg-slate-50 text-slate-500 font-bold rounded-xl px-3 py-1">
                  {stat.trend}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                <p className="text-4xl font-headline font-bold text-slate-900 tracking-tight">{stat.val}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden">
          <CardHeader className="p-10 border-b border-slate-50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-headline font-bold">Academic Trajectory</CardTitle>
                <CardDescription className="text-base">Institutional aggregate scoring across all departments.</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="font-bold text-primary hover:bg-primary/5 rounded-xl px-4">
                Full Analytics <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="h-[450px] p-10">
            {mounted && students?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={students.slice(0, 5).map(s => ({ name: s.firstName, score: s.gpa * 25 }))}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '24px', border: 'none' }} />
                  <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <TrendingUp className="h-12 w-12 text-slate-200 mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No performance data captured yet</p>
                <p className="text-slate-300 text-xs mt-2">Charts will populate once term assessments are finalized.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-slate-900 text-white overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:rotate-12 transition-transform">
              <ShieldCheck className="h-20 w-20 text-slate-500" />
            </div>
            <CardHeader className="p-10 pb-4 relative z-10">
              <Badge className="bg-slate-700 text-white font-bold text-[9px] uppercase tracking-widest px-3 py-1 w-fit">Registry Audit</Badge>
              <CardTitle className="text-2xl font-headline font-bold mt-4">Growth Reports</CardTitle>
            </CardHeader>
            <CardContent className="p-10 pt-0 relative z-10 space-y-6">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                <p className="text-sm font-medium text-slate-300 leading-relaxed italic">
                  {students?.length ? "The institutional registry is healthy. Standard reports are available for export based on the current term data." : "Awaiting student data entry for administrative reporting."}
                </p>
              </div>
              <Button className="w-full h-14 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-2xl font-bold flex items-center justify-center gap-2" disabled={!students?.length}>
                <FileText className="h-5 w-5" /> Generate Standard Export
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
            <CardHeader className="p-10 border-b border-slate-50">
              <CardTitle className="text-xl font-headline font-bold flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-primary" /> Recent Broadcasts
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {announcements?.length ? (
                <div className="divide-y divide-slate-50">
                  {announcements.map((item: any) => (
                    <div key={item.id} className="p-8 flex items-center justify-between hover:bg-slate-50 transition-all group">
                      <div className="space-y-1">
                        <p className="font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{item.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                      </div>
                      <span className="text-xs font-bold text-slate-400">{item.timestamp?.toDate ? new Date(item.timestamp.toDate()).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Now'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center text-slate-300 font-bold uppercase tracking-widest text-[10px]">No active broadcasts</div>
              )}
              <Button variant="ghost" className="w-full h-16 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-primary" asChild>
                <a href="/dashboard/announcements">Manage Broadcasts</a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
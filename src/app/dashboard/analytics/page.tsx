"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  TrendingUp, 
  Activity, 
  Users, 
  GraduationCap, 
  Target, 
  Download,
  Filter,
  ShieldCheck,
  Database
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, limit } from "firebase/firestore";

export default function AnalyticsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const studentsQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "students"), limit(1000));
  }, [db, user?.schoolId]);

  const teachersQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "teachers"), limit(200));
  }, [db, user?.schoolId]);

  const { data: students, loading: loadingStudents } = useCollection(studentsQ);
  const { data: teachers, loading: loadingTeachers } = useCollection(teachersQ);

  const genderDistribution = React.useMemo(() => {
    if (!students?.length) return [];
    const counts = students.reduce((acc: any, s: any) => {
      const g = s.gender || 'Other';
      acc[g] = (acc[g] || 0) + 1;
      return acc;
    }, {});
    
    return [
      { name: "Male", value: counts["Male"] || 0, fill: "hsl(var(--primary))" },
      { name: "Female", value: counts["Female"] || 0, fill: "hsl(var(--secondary))" },
      { name: "Other", value: (counts["Other"] || 0) + (counts["other"] || 0), fill: "hsl(var(--muted))" },
    ].filter(item => item.value > 0);
  }, [students]);

  const avgAttendance = React.useMemo(() => {
    if (!students?.length) return "N/A";
    const total = students.reduce((sum: number, s: any) => sum + (s.attendanceRate || 0), 0);
    const avg = total / students.length;
    return avg > 0 ? avg.toFixed(1) + "%" : "0%";
  }, [students]);

  if (!mounted) return null;

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold">Institutional Analytics</h1>
          <p className="text-muted-foreground text-lg">High-fidelity metrics and academic growth trajectories.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 rounded-xl border-slate-200 font-bold">
            <Filter className="h-4 w-4 mr-2" /> Parameters
          </Button>
          <Button className="h-11 bg-primary rounded-xl font-bold shadow-lg shadow-primary/20">
            <Download className="h-4 w-4 mr-2" /> Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total Enrollment", val: loadingStudents ? "..." : students?.length || 0, trend: "Live", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Avg. Attendance", val: loadingStudents ? "..." : avgAttendance, trend: "Syncing", icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Retention Rate", val: "N/A", trend: "Optimal", icon: Target, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Certified Faculty", val: loadingTeachers ? "..." : teachers?.length || 0, trend: "Full", icon: GraduationCap, color: "text-amber-600", bg: "bg-amber-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-xl rounded-[2rem] bg-white group hover:scale-[1.02] transition-all">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bg} ${stat.color} h-12 w-12 rounded-2xl flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <Badge variant="outline" className="border-none bg-slate-50 text-slate-400 font-bold text-[9px] uppercase">{stat.trend}</Badge>
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-headline font-bold text-slate-900 mt-1">{stat.val}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <Card className="xl:col-span-2 border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden">
          <CardHeader className="p-10 border-b border-slate-50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-headline font-bold">Performance Trajectory</CardTitle>
                <CardDescription>Aggregate institutional scoring trends over current term.</CardDescription>
              </div>
              <Badge className="bg-primary/5 text-primary border-none px-4 py-1.5 rounded-full font-bold text-[10px] uppercase">Live Sync</Badge>
            </div>
          </CardHeader>
          <CardContent className="h-[450px] p-10 flex flex-col items-center justify-center text-center">
            <TrendingUp className="h-16 w-16 text-slate-100 mb-4" />
            <h3 className="text-xl font-headline font-bold text-slate-300">No performance trajectory data</h3>
            <p className="text-slate-400 text-sm max-w-xs mt-2">Historical trends will appear here once term assessments are finalized across all levels.</p>
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white p-10 relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <Badge className="bg-slate-700 text-white border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">Registry Metrics</Badge>
                <ShieldCheck className="h-5 w-5 text-slate-500" />
              </div>
              <h3 className="text-2xl font-headline font-bold">Portal Engagement</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {students?.length 
                  ? "Standard analytical models are processing login frequency and record updates. System health is within optimal parameters."
                  : "Awaiting higher record volume to initialize institutional engagement reports."}
              </p>
              <div className="p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl space-y-4">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-500">
                  <span>Data Integrity</span>
                  <span className="text-primary">100%</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full w-[100%] bg-primary shadow-lg shadow-primary/40" />
                </div>
              </div>
            </div>
            <div className="absolute -bottom-20 -right-20 h-64 w-64 bg-primary/10 rounded-full blur-[100px]" />
          </Card>

          <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-10">
            <CardHeader className="p-0 mb-6">
              <CardTitle className="text-xl font-bold">Student Demographics</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {genderDistribution.length > 0 ? (
                <>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={genderDistribution}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {genderDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3 mt-6">
                    {genderDistribution.map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                        <div className="flex items-center gap-3">
                          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.fill }} />
                          <span className="text-xs font-bold text-slate-600">{item.name}</span>
                        </div>
                        <span className="text-xs font-black text-slate-900">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-20 text-center">
                  <Database className="h-12 w-12 text-slate-100 mx-auto mb-4" />
                  <p className="text-slate-300 font-bold uppercase tracking-widest text-[10px]">No demographics recorded</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
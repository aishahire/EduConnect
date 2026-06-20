"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookMarked, 
  CalendarDays, 
  Clock, 
  Trophy, 
  ChevronRight,
  Activity,
  Loader2,
  TrendingUp,
  Sparkles,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import Link from "next/link";
import { useUser, useFirestore, useCollection, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit, doc, orderBy } from "firebase/firestore";
import { generateStudentAcademicInsight, StudentAcademicInsightOutput } from "@/ai/flows/student-academic-insight-generation";

export function StudentDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const [insight, setInsight] = React.useState<StudentAcademicInsightOutput | null>(null);
  const [loadingInsight, setLoadingInsight] = React.useState(false);

  const studentRef = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.uid) return null;
    return doc(db, "schools", user.schoolId, "students", user.uid);
  }, [db, user?.schoolId, user?.uid]);

  const { data: student, loading: loadingStudent } = useDoc(studentRef);

  const attendanceQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.uid) return null;
    return query(
      collection(db, "schools", user.schoolId, "attendance"),
      where("studentId", "==", user.uid),
      orderBy("timestamp", "desc"),
      limit(100)
    );
  }, [db, user?.schoolId, user?.uid]);

  const homeworkQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !student?.class) return null;
    return query(
      collection(db, "schools", user.schoolId, "homework"), 
      where("class", "==", student.class),
      limit(4)
    );
  }, [db, user?.schoolId, student?.class]);

  const marksQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.uid) return null;
    return query(
      collection(db, "schools", user.schoolId, "marks"),
      where("studentId", "==", user.uid),
      orderBy("timestamp", "desc"),
      limit(50)
    );
  }, [db, user?.schoolId, user?.uid]);

  const { data: homeworks } = useCollection(homeworkQuery);
  const { data: attendanceLogs } = useCollection(attendanceQ);
  const { data: marks } = useCollection(marksQuery);

  const calculatedAttendance = React.useMemo(() => {
    if (!attendanceLogs?.length) return 0;
    const present = attendanceLogs.filter(l => l.status === 'present').length;
    return Math.round((present / attendanceLogs.length) * 100);
  }, [attendanceLogs]);

  const handleGenerateInsight = async () => {
    if (!student || loadingInsight) return;
    setLoadingInsight(true);
    try {
      const result = await generateStudentAcademicInsight({
        studentId: student.id,
        studentName: student.name || `${student.firstName} ${student.lastName}`,
        grades: (marks || []).map(m => ({
          subject: m.subjectName,
          grade: m.score,
          timestamp: m.timestamp?.toDate?.()?.toISOString() || new Date().toISOString(),
        })),
        attendanceRecords: (attendanceLogs || []).map(a => ({
          date: a.date,
          status: a.status as 'present' | 'absent' | 'late',
        })),
      });
      setInsight(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingInsight(false);
    }
  };

  if (loadingStudent) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Authenticating Launchpad...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-headline font-bold tracking-tighter text-slate-900">Academic <span className="text-primary italic">Launchpad</span></h1>
          <p className="text-slate-500 text-xl font-medium">Your personalized learning portal for {student?.class || 'your courses'}.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 font-bold hover:shadow-xl transition-all" asChild>
            <Link href="/dashboard/grades"><Trophy className="h-4 w-4 mr-2" /> Performance Dossier</Link>
          </Button>
          <Button className="h-12 px-8 rounded-2xl bg-secondary shadow-2xl shadow-secondary/30 font-bold text-white" asChild>
            <Link href="/dashboard/homework"><BookMarked className="h-4 w-4 mr-2" /> Assignment Hub</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Real-time Presence", val: `${calculatedAttendance}%`, icon: Clock, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Academic GPA", val: student?.gpa?.toFixed(2) || "0.00", icon: Trophy, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Active Tasks", val: homeworks?.length || 0, icon: BookMarked, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Term Status", val: student?.status || "Good", icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50" },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] bg-white group hover:scale-[1.05] transition-all duration-500">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className={`${stat.bg} ${stat.color} h-12 w-12 rounded-2xl flex items-center justify-center`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <Badge variant="outline" className="border-slate-100 text-slate-400 font-bold text-[9px] uppercase tracking-widest px-2 py-0.5">Live</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">{stat.label}</p>
                <p className="text-3xl font-headline font-bold text-slate-900 tracking-tight">{stat.val}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2 border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
          <CardHeader className="p-10 border-b border-slate-50 bg-slate-50 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-headline font-bold text-slate-900 flex items-center gap-3">
                <Sparkles className="h-7 w-7 text-primary" /> AI Performance Insight
              </CardTitle>
              <CardDescription className="text-base">Institutional academic standing and trajectory analysis.</CardDescription>
            </div>
            {!insight && (
              <Button 
                onClick={handleGenerateInsight} 
                disabled={loadingInsight}
                className="rounded-xl bg-primary shadow-lg shadow-primary/20 font-bold h-11"
              >
                {loadingInsight ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Sparkles className="h-4 w-4 mr-2" />}
                Generate Report
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-10 space-y-8">
            {insight ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-8 rounded-[2.5rem] bg-slate-900 text-white relative overflow-hidden">
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold text-primary uppercase mb-2 tracking-[0.2em]">Holistic Overview</p>
                    <p className="text-lg leading-relaxed text-slate-300 italic">"{insight.summaryReport}"</p>
                  </div>
                  <div className="absolute -bottom-10 -right-10 h-32 w-32 bg-primary/10 rounded-full blur-2xl" />
                </div>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Key Recommendations</h4>
                    <div className="space-y-3">
                      {insight.recommendations.slice(0, 3).map((rec, i) => (
                        <div key={i} className="flex gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                          <div className="h-2 w-2 rounded-full bg-primary mt-1.5 shrink-0" />
                          <p className="text-sm font-medium text-slate-600 leading-relaxed">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Performance Metrics</h4>
                    <div className="space-y-3">
                      {insight.performanceInsights.slice(0, 3).map((pi, i) => (
                        <div key={i} className="flex gap-3 p-4 rounded-2xl bg-blue-50/50 border border-blue-100">
                          <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                          <p className="text-sm font-medium text-slate-600 leading-relaxed">{pi}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-50">
                <TrendingUp className="h-12 w-12 text-slate-300 mb-4" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No active AI analysis</p>
                <p className="text-slate-300 text-xs mt-2">Generate a personalized academic insight report using current term data.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden flex flex-col">
          <CardHeader className="p-10 border-b border-slate-50">
            <CardTitle className="text-xl font-headline font-bold flex items-center gap-2">
              <BookMarked className="h-6 w-6 text-primary" /> Recent Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            <div className="divide-y divide-slate-50">
              {homeworks?.length === 0 ? (
                <div className="p-20 text-center text-slate-300 font-bold uppercase tracking-widest text-[10px]">No pending tasks</div>
              ) : (
                homeworks?.map((hw: any) => (
                  <div key={hw.id} className="p-8 hover:bg-slate-50 transition-colors group">
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary" className="bg-primary/5 text-primary text-[8px] font-bold uppercase tracking-tighter">
                        {hw.subjectName}
                      </Badge>
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Due {new Date(hw.dueDate).toLocaleDateString()}</p>
                    </div>
                    <p className="font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{hw.title}</p>
                  </div>
                ))
              )}
            </div>
          </CardContent>
          <Button variant="ghost" className="w-full h-16 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-primary rounded-none border-t" asChild>
            <Link href="/dashboard/homework">Manage All Assignments</Link>
          </Button>
        </Card>
      </div>
    </div>
  );
}

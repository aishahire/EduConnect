"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  GraduationCap, 
  BookOpen, 
  Trophy, 
  TrendingUp, 
  Plus, 
  ArrowRight,
  ClipboardList,
  History,
  ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { useCollection, useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, where } from "firebase/firestore";

export default function GradesDashboard() {
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const examsQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(
      collection(db, "schools", user.schoolId, "exams"),
      orderBy("startDate", "desc"),
      limit(5)
    );
  }, [db, user?.schoolId]);

  const marksQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.uid || !user?.role) return null;
    const baseRef = collection(db, "schools", user.schoolId, "marks");
    
    // Students and Parents only see marks for their specific student entity
    if (user.role === 'Student') {
      return query(baseRef, where("studentId", "==", user.uid), orderBy("timestamp", "desc"), limit(50));
    }
    if (user.role === 'Parent' && user.linkedStudentId) {
      return query(baseRef, where("studentId", "==", user.linkedStudentId), orderBy("timestamp", "desc"), limit(50));
    }
    
    // Staff can list recently recorded marks across the institution
    return query(baseRef, orderBy("timestamp", "desc"), limit(50));
  }, [db, user?.schoolId, user?.uid, user?.role, user?.linkedStudentId]);

  const { data: exams, loading: loadingExams } = useCollection(examsQuery);
  const { data: marks, loading: loadingMarks, error: marksError } = useCollection(marksQuery);

  const canManage = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Teacher';

  if (!mounted) return null;

  if (marksError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <ShieldAlert className="h-16 w-16 text-destructive opacity-20" />
        <h2 className="text-2xl font-headline font-bold">Gradebook Sync Issue</h2>
        <p className="text-muted-foreground max-w-md">We encountered a permission issue accessing the academic registry. Please verify your institutional role or refresh the portal.</p>
        <Button variant="outline" onClick={() => window.location.reload()} className="rounded-xl font-bold">Retry Connection</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Academic Gradebook</h1>
          <p className="text-muted-foreground text-lg">Centralized examination management and performance tracking.</p>
        </div>
        <div className="flex gap-3">
          {canManage && (
            <Button className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold" asChild>
              <Link href="/dashboard/grades/exams">
                <Plus className="h-4 w-4 mr-2" />
                New Exam Term
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">GPA / Avg.</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {marks?.length ? (marks.reduce((s, m) => s + (m.score || 0), 0) / marks.length).toFixed(1) + "%" : "N/A"}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs font-bold text-green-600 uppercase">
              <TrendingUp className="h-3 w-3" /> Live analysis
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Exams Taken</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{new Set(marks?.map(m => m.examId)).size}</div>
            <p className="mt-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Across all subjects</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-secondary text-secondary-foreground rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Best Subject</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold truncate">
              {marks?.length ? marks.sort((a,b) => (b.score || 0) - (a.score || 0))[0].subjectName : "N/A"}
            </div>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest opacity-70">Top Performance</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl border-l-4 border-amber-500">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-600">Pending Marks</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-amber-600">
              {exams?.filter(e => e.status === 'Published').length || 0}
            </div>
            <p className="mt-2 text-xs font-bold text-amber-600/80 uppercase">Assessments in progress</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <Card className="xl:col-span-2 border-none shadow-xl bg-card rounded-2xl overflow-hidden">
          <CardHeader className="bg-muted/10">
            <CardTitle>Detailed Results Registry</CardTitle>
            <CardDescription>Official institutional academic records.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {loadingMarks ? (
              <div className="py-20 text-center animate-pulse text-xs font-bold uppercase tracking-widest text-muted-foreground">Accessing Registry...</div>
            ) : marks?.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground">
                <BookOpen className="h-10 w-10 mx-auto mb-4 opacity-10" />
                <p className="font-bold uppercase tracking-widest text-xs">No academic records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/30">
                    <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                      <th className="px-8 py-4">Assessment Term</th>
                      <th>Subject</th>
                      <th>Score</th>
                      <th>Grade</th>
                      <th className="px-8 text-right">Certified</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-muted/50">
                    {marks?.map((mark: any) => (
                      <tr key={mark.id} className="hover:bg-muted/10 transition-colors">
                        <td className="px-8 py-5">
                          <p className="font-bold text-sm">{mark.examTitle}</p>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                            {mark.timestamp?.toDate ? new Date(mark.timestamp.toDate()).toLocaleDateString() : 'Recent'}
                          </p>
                        </td>
                        <td className="text-sm font-bold text-slate-600">{mark.subjectName}</td>
                        <td>
                          <span className="font-headline font-bold text-lg">{mark.score}</span>
                          <span className="text-[10px] text-muted-foreground ml-1">/ {mark.maxScore}</span>
                        </td>
                        <td>
                          <Badge className={`font-headline font-bold h-10 w-10 flex items-center justify-center rounded-xl border-none ${
                            (mark.score / (mark.maxScore || 100)) >= 0.8 ? 'bg-emerald-50 text-emerald-600' : 
                            (mark.score / (mark.maxScore || 100)) >= 0.4 ? 'bg-amber-50 text-amber-600' : 'bg-destructive/10 text-destructive'
                          }`}>
                            {mark.grade}
                          </Badge>
                        </td>
                        <td className="px-8 text-right">
                          <Badge variant="outline" className="border-slate-100 text-slate-400 font-bold uppercase text-[8px]">Registry Secure</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-8">
          <Card className="border-none shadow-xl bg-card rounded-2xl overflow-hidden">
            <CardHeader className="bg-primary/5">
              <CardTitle className="text-lg">Examination Terms</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-6">
              {loadingExams ? (
                <div className="py-10 text-center animate-pulse">Loading exams...</div>
              ) : exams?.length === 0 ? (
                <div className="py-10 text-center text-muted-foreground text-xs font-bold uppercase">No terms defined</div>
              ) : (
                exams?.map((exam: any) => (
                  <div key={exam.id} className="p-4 rounded-xl border group hover:border-primary/50 transition-all bg-muted/20">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold text-sm">{exam.title}</p>
                      <Badge variant={exam.status === 'Published' ? 'default' : 'secondary'} className="text-[9px] uppercase tracking-tighter">
                        {exam.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{exam.type} • {new Date(exam.startDate).toLocaleDateString()}</p>
                      {canManage && exam.status === 'Published' && (
                        <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold text-primary group-hover:bg-primary group-hover:text-white" asChild>
                          <Link href={`/dashboard/grades/entry/${exam.id}`}>
                            Enter Marks <ArrowRight className="h-3 w-3 ml-1" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
              <Button variant="outline" className="w-full rounded-xl font-bold text-xs" asChild>
                <Link href="/dashboard/grades/exams">View All Assessment Windows</Link>
              </Button>
            </CardContent>
          </Card>
          
          <Card className="border-none shadow-xl bg-slate-900 text-white p-8 rounded-[2rem] relative overflow-hidden">
             <div className="relative z-10">
               <Trophy className="h-10 w-10 text-primary mb-4" />
               <h3 className="text-xl font-headline font-bold mb-2">Academic Standing</h3>
               <p className="text-slate-400 text-sm leading-relaxed mb-6">
                 Your performance indices are tracked against institutional benchmarks to ensure optimal growth.
               </p>
               <Button variant="outline" className="w-full border-white/10 hover:bg-white/10 text-white rounded-xl font-bold text-xs">
                 View Merit List
               </Button>
             </div>
             <div className="absolute -bottom-10 -right-10 h-40 w-40 bg-primary/10 rounded-full blur-3xl" />
          </Card>
        </div>
      </div>
    </div>
  );
}
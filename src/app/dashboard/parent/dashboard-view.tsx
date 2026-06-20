
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, MessageCircle, AlertCircle, TrendingUp, Calendar, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where, orderBy, limit } from "firebase/firestore";

export function ParentDashboard() {
  const { user } = useUser();
  const db = useFirestore();

  const childRef = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.linkedStudentId) return null;
    return doc(db, "schools", user.schoolId, "students", user.linkedStudentId);
  }, [db, user?.schoolId, user?.linkedStudentId]);

  const { data: child, loading: loadingChild } = useDoc(childRef);

  const homeworkQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !child?.class) return null;
    return query(
      collection(db, "schools", user.schoolId, "homework"),
      where("class", "==", child.class),
      orderBy("dueDate", "asc"),
      limit(3)
    );
  }, [db, user?.schoolId, child?.class]);

  const attendanceQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.linkedStudentId) return null;
    return query(
      collection(db, "schools", user.schoolId, "attendance"),
      where("studentId", "==", user.linkedStudentId),
      orderBy("timestamp", "desc"),
      limit(100)
    );
  }, [db, user?.schoolId, user?.linkedStudentId]);

  const { data: homeworks } = useCollection(homeworkQuery);
  const { data: attendanceLogs } = useCollection(attendanceQ);

  const calculatedAttendance = React.useMemo(() => {
    if (!attendanceLogs?.length) return 0;
    const present = attendanceLogs.filter(l => l.status === 'present').length;
    return Math.round((present / attendanceLogs.length) * 100);
  }, [attendanceLogs]);

  if (loadingChild) {
    return (
      <div className="py-20 text-center animate-pulse">
        <Loader2 className="h-10 w-10 animate-spin mx-auto mb-4 text-primary opacity-20" />
        <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Syncing Guardian Data...</p>
      </div>
    );
  }

  if (!child && !loadingChild) {
    return (
      <div className="py-20 text-center space-y-6">
        <AlertCircle className="h-16 w-16 mx-auto text-amber-500 opacity-20" />
        <h2 className="text-2xl font-headline font-bold">Child Record Not Linked</h2>
        <p className="text-muted-foreground max-w-md mx-auto">Please contact your school administrator to link your parent profile to your child's student record.</p>
        <Button variant="outline" className="rounded-xl font-bold" asChild>
          <Link href="/dashboard/messages">Message Administration</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 border-4 border-background shadow-xl">
            <AvatarImage src={child?.profilePhoto || `https://picsum.photos/seed/${child?.id}/100/100`} />
            <AvatarFallback className="font-bold bg-primary/10 text-primary">{child?.firstName?.[0]}{child?.lastName?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">{child?.name}'s Academic Portfolio</h1>
            <p className="text-muted-foreground">Guardian Portal • {child?.class} - Section {child?.section}</p>
          </div>
        </div>
        <Badge variant="outline" className="h-8 px-4 rounded-xl border-primary/20 text-primary font-bold">
          Role: Guardian
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="shadow-xl border-none bg-white rounded-3xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Attendance</p>
          <div className="text-3xl font-bold">{calculatedAttendance}%</div>
          <Progress value={calculatedAttendance} className="h-1.5 mt-3 bg-muted" />
        </Card>
        <Card className="shadow-xl border-none bg-white rounded-3xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Aggregate GPA</p>
          <div className="text-3xl font-bold text-primary">{child?.gpa?.toFixed(2) || "0.00"}</div>
          <p className="mt-2 text-[10px] font-bold text-green-600 uppercase">Academic Status: Good</p>
        </Card>
        <Card className="shadow-xl border-none bg-white rounded-3xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Pending Tasks</p>
          <div className="text-3xl font-bold">{homeworks?.length || 0}</div>
          <p className="text-[10px] text-muted-foreground font-medium mt-1 uppercase">Awaiting Submission</p>
        </Card>
        <Card className="shadow-xl border-none border-l-4 border-destructive bg-white rounded-3xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-destructive mb-2">Academic Alerts</p>
          <div className="text-3xl font-bold text-destructive">0</div>
          <p className="text-[10px] text-muted-foreground font-medium mt-1 italic">No critical concerns found</p>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2 shadow-2xl border-none overflow-hidden rounded-[2.5rem]">
          <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 font-headline"><Sparkles className="h-5 w-5 text-primary" /> AI Growth Intelligence</CardTitle>
                <CardDescription>Guardian Support Engine</CardDescription>
              </div>
              <Badge className="bg-primary text-white font-bold px-3 py-1 rounded-full uppercase tracking-widest text-[8px]">Live Analysis</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-slate-600 leading-relaxed italic text-lg">
                "{child?.firstName} is currently maintaining a {calculatedAttendance}% attendance rate based on {attendanceLogs?.length || 0} historical logs. We recommend reviewing the upcoming assignments to ensure continued academic excellence."
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="rounded-2xl font-bold h-12 border-slate-200" asChild>
                <Link href={`/dashboard/students/${child?.id}`}><TrendingUp className="h-4 w-4 mr-2" /> Detailed Analysis</Link>
              </Button>
              <Button className="rounded-2xl bg-secondary hover:bg-secondary/90 shadow-lg shadow-secondary/20 font-bold h-12" asChild>
                <Link href="/dashboard/messages"><MessageCircle className="h-4 w-4 mr-2" /> Chat with Teacher</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-2xl border-none bg-white rounded-[2.5rem] overflow-hidden">
          <CardHeader className="p-8 border-b border-slate-50">
            <CardTitle className="text-lg font-headline flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" /> Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {homeworks?.length === 0 ? (
                <div className="p-10 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest">No pending tasks</div>
              ) : (
                homeworks?.map((item: any) => (
                  <div key={item.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-slate-900">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Due {new Date(item.dueDate).toLocaleDateString()}</p>
                    </div>
                    <Badge variant="secondary" className="bg-primary/5 text-primary text-[8px] font-bold uppercase px-2 py-0.5">Active</Badge>
                  </div>
                ))
              )}
            </div>
            <Button variant="ghost" className="w-full h-14 text-xs font-bold uppercase tracking-widest text-slate-400 hover:text-primary rounded-none" asChild>
              <Link href="/dashboard/homework">View Assignment Hub</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ClipboardList, 
  Plus, 
  Clock, 
  FileText,
  Search,
  ShieldAlert
} from "lucide-react";
import Link from "next/link";
import { useCollection, useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, where } from "firebase/firestore";
import { Input } from "@/components/ui/input";

export default function HomeworkPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = React.useState("");

  const homeworkQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    
    const baseRef = collection(db, "schools", user.schoolId, "homework");
    
    // Role based filtering ensures we stay within Security Rule boundaries
    if (user.role === 'Student') {
      return query(
        baseRef,
        where("class", "==", user.class || "1st Standard"), 
        orderBy("dueDate", "asc")
      );
    }
    
    if (user.role === 'Teacher') {
      return query(
        baseRef,
        where("teacherId", "==", user.uid),
        orderBy("dueDate", "asc")
      );
    }

    return query(baseRef, orderBy("dueDate", "asc"));
  }, [db, user?.schoolId, user?.uid, user?.role, user?.class]);

  const { data: homeworks, loading, error } = useCollection(homeworkQuery);

  const canCreate = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Teacher' || user?.role === 'Principal';

  const filteredHomeworks = React.useMemo(() => {
    if (!homeworks) return [];
    return homeworks.filter(h => 
      h.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.subjectName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [homeworks, searchTerm]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <ShieldAlert className="h-16 w-16 text-destructive opacity-20" />
        <h2 className="text-2xl font-headline font-bold">Registry Sync Issue</h2>
        <p className="text-muted-foreground max-w-md">We encountered a permission issue accessing the homework registry. Please refresh your portal or check your institutional ID.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Assignments & Homework</h1>
          <p className="text-muted-foreground text-lg">Manage class tasks, due dates, and submissions.</p>
        </div>
        {canCreate && (
          <Button className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold" asChild>
            <Link href="/dashboard/homework/create">
              <Plus className="h-4 w-4 mr-2" />
              Assign Homework
            </Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Active Tasks</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{loading ? "..." : (homeworks?.length || 0)}</div>
            <p className="mt-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Awaiting action</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Completion Rate</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">--%</div>
            <p className="mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">Aggregate Data</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-secondary text-secondary-foreground rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Pending Grades</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">0</div>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-widest opacity-70">Awaiting Feedback</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-xl bg-card rounded-2xl border-l-4 border-destructive">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest text-destructive">Urgent</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">0</div>
            <p className="mt-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest italic">No overdue tasks</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Registry</h2>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search assignments..." 
              className="pl-12 h-12 bg-muted/30 border-none rounded-xl"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="h-48 animate-pulse bg-muted/50 border-none rounded-2xl" />
            ))
          ) : filteredHomeworks.length === 0 ? (
            <div className="col-span-full py-20 text-center text-muted-foreground bg-white rounded-3xl border-2 border-dashed">
              <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-10" />
              <p className="font-bold uppercase tracking-widest text-xs">No assignments found for this level</p>
            </div>
          ) : (
            filteredHomeworks.map((homework: any) => (
              <HomeworkCard key={homework.id} homework={homework} userRole={user?.role} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function HomeworkCard({ homework, userRole }: { homework: any, userRole: string | undefined }) {
  const isOverdue = homework.dueDate ? new Date(homework.dueDate) < new Date() : false;
  
  return (
    <Card className="border-none shadow-xl bg-card rounded-2xl hover:shadow-2xl transition-all group overflow-hidden border-t-4 border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary" className="bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-tighter">
            {homework.subjectName}
          </Badge>
          <div className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            <Clock className={`h-3 w-3 ${isOverdue ? 'text-destructive' : ''}`} />
            <span className={isOverdue ? 'text-destructive' : ''}>
              {homework.dueDate ? new Date(homework.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'N/A'}
            </span>
          </div>
        </div>
        <CardTitle className="text-xl group-hover:text-primary transition-colors">{homework.title}</CardTitle>
        <CardDescription className="line-clamp-2 mt-1">{homework.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-3 py-3 border-y border-muted/50">
          <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center text-[10px] font-bold">
            {homework.teacherName?.[0] || 'T'}
          </div>
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Assigned By</p>
            <p className="text-xs font-bold">{homework.teacherName}</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {homework.attachments?.length > 0 && (
              <Badge variant="outline" className="text-[9px] font-bold uppercase">
                <FileText className="h-3 w-3 mr-1" /> {homework.attachments.length}
              </Badge>
            )}
            <Badge className={`text-[9px] font-bold uppercase ${isOverdue ? 'bg-destructive/10 text-destructive' : 'bg-amber-100 text-amber-700'}`}>
              {isOverdue ? 'Overdue' : 'Pending'}
            </Badge>
          </div>
          <Button variant="ghost" size="sm" className="h-8 text-xs font-bold text-primary group-hover:bg-primary group-hover:text-white" asChild>
            <Link href={`/dashboard/homework/${homework.id}`}>
              View Details
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

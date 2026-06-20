"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Calendar, 
  ArrowRight,
  Loader2,
  Trash2
} from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, addDoc, deleteDoc, doc } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import Link from "next/link";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

export default function ExamsManagementPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [isCreateOpen, setIsCreateOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const examsQuery = React.useMemo(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "exams"), orderBy("startDate", "desc"));
  }, [db, user?.schoolId]);

  const { data: exams, loading } = useCollection(examsQuery);

  const handleCreateExam = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user?.schoolId) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const examData = {
      title: formData.get("title"),
      type: formData.get("type"),
      startDate: formData.get("date"),
      status: "Published",
      schoolId: user.schoolId,
      createdAt: new Date().toISOString()
    };

    const examColl = collection(db, "schools", user.schoolId, "exams");
    addDoc(examColl, examData)
      .then(() => {
        setIsCreateOpen(false);
        toast({ title: "Exam Scheduled", description: "New examination term added successfully." });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: examColl.path,
          operation: 'create',
          requestResourceData: examData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const handleDeleteExam = (id: string) => {
    if (!db || !user?.schoolId) return;
    const examRef = doc(db, "schools", user.schoolId, "exams", id);
    deleteDoc(examRef)
      .then(() => {
        toast({ title: "Exam Deleted" });
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: examRef.path,
          operation: 'delete',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Examination Hub</h1>
          <p className="text-muted-foreground text-lg">Manage schedules and leverage AI for paper generation.</p>
        </div>
        <div className="flex gap-3">
          <Button 
            className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Exam Term
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-40 animate-pulse bg-muted/50 border-none rounded-2xl" />
          ))
        ) : exams?.length === 0 ? (
          <div className="col-span-full py-20 text-center text-muted-foreground bg-muted/10 rounded-3xl border-2 border-dashed">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">No exams scheduled yet</p>
          </div>
        ) : (
          exams?.map((exam: any) => (
            <Card key={exam.id} className="border-none shadow-xl bg-card rounded-2xl hover:shadow-2xl transition-all group overflow-hidden">
              <CardHeader className="pb-3 border-b border-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="bg-primary/5 text-primary text-[10px] font-bold uppercase tracking-tighter">
                    {exam.type}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDeleteExam(exam.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <CardTitle className="text-xl group-hover:text-primary transition-colors">{exam.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-muted/50 flex items-center justify-center">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Commences</p>
                    <p className="text-sm font-bold">{new Date(exam.startDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge className="bg-green-100 text-green-700 font-bold text-[9px] uppercase">Active</Badge>
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-bold text-primary" asChild>
                    <Link href={`/dashboard/grades/entry/${exam.id}`}>
                      Enter Marks <ArrowRight className="h-3 w-3 ml-1" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="rounded-3xl border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline font-bold">Schedule Examination</DialogTitle>
            <DialogDescription>Define a new academic term or examination window.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateExam} className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest">Exam Title</Label>
              <Input name="title" placeholder="e.g. Mid-Term Assessment 2024" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest">Type</Label>
                <Select name="type" defaultValue="Midterm">
                  <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Quiz">Quiz</SelectItem>
                    <SelectItem value="Midterm">Midterm</SelectItem>
                    <SelectItem value="Final">Final Exam</SelectItem>
                    <SelectItem value="Unit Test">Unit Test</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest">Start Date</Label>
                <Input name="date" type="date" required className="h-12 bg-muted/30 border-none rounded-xl" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="w-full h-12 bg-primary font-bold rounded-xl shadow-xl shadow-primary/20" disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Publish Examination
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plus, 
  Search, 
  MessageSquare, 
  CheckCircle2, 
  Clock,
  Filter,
  Loader2
} from "lucide-react";
import { useUser, useFirestore, useCollection } from "@/firebase";
import { collection, query, addDoc, serverTimestamp, orderBy } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

export default function ComplaintsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [isAdding, setIsAdding] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const complaintsQuery = React.useMemo(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "complaints"), orderBy("timestamp", "desc"));
  }, [db, user?.schoolId]);

  const { data: complaints, loading } = useCollection(complaintsQuery);

  const handleAddComplaint = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user?.schoolId) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const complaintData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      category: formData.get("category") as string,
      status: "Pending",
      priority: "Medium",
      submittedBy: user.name || user.email,
      submitterId: user.uid,
      submitterRole: user.role,
      timestamp: serverTimestamp(),
      schoolId: user.schoolId
    };

    const collRef = collection(db, "schools", user.schoolId, "complaints");
    addDoc(collRef, complaintData)
      .then(() => {
        setIsAdding(false);
        setSubmitting(false);
        toast({ title: "Feedback Logged", description: "Your complaint/suggestion has been submitted to administration." });
      })
      .catch(async (e) => {
        setSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: collRef.path,
          operation: 'create',
          requestResourceData: complaintData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const filteredComplaints = complaints?.filter(c => 
    c.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.submittedBy?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Feedback & Grievances</h1>
          <p className="text-muted-foreground text-lg">Centralized system for school-wide complaints and suggestions.</p>
        </div>
        <Button 
          className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold"
          onClick={() => setIsAdding(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          File New Complaint
        </Button>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search feedback logs..." 
            className="pl-12 h-12 bg-card shadow-sm border-none rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="h-12 rounded-xl px-6 font-bold">
          <Filter className="h-4 w-4 mr-2" /> Filter
        </Button>
      </div>

      {isAdding && (
        <Card className="border-none shadow-2xl bg-card rounded-3xl animate-in slide-in-from-top-4">
          <CardHeader className="bg-primary/5">
            <CardTitle>File Feedback</CardTitle>
            <CardDescription>All submissions are tracked and monitored by school administrators.</CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <form onSubmit={handleAddComplaint} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest">Title</label>
                  <Input name="title" required placeholder="Subject of concern" className="h-11 bg-muted/30 border-none rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest">Category</label>
                  <select name="category" className="w-full h-11 bg-muted/30 border-none rounded-xl px-3 text-sm font-medium">
                    <option>Infrastructure</option>
                    <option>Academic</option>
                    <option>Behavioral</option>
                    <option>Administrative</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest">Description</label>
                <Textarea name="description" required placeholder="Provide full details..." className="min-h-[150px] bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1 h-12 bg-primary font-bold rounded-xl" disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <MessageSquare className="h-4 w-4 mr-2" />}
                  Submit Report
                </Button>
                <Button type="button" variant="ghost" className="h-12 px-8 font-bold" onClick={() => setIsAdding(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-48 animate-pulse bg-muted/50 border-none rounded-2xl" />
          ))
        ) : filteredComplaints?.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-muted/10 rounded-3xl border-2 border-dashed">
            <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-10" />
            <p className="font-bold uppercase tracking-widest text-xs">No active grievances found</p>
          </div>
        ) : (
          filteredComplaints?.map((comp: any) => (
            <Card key={comp.id} className="border-none shadow-xl bg-card rounded-2xl overflow-hidden group hover:shadow-2xl transition-all">
              <CardHeader className="pb-3 border-b border-muted/50">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="bg-primary/5 text-primary text-[9px] font-bold uppercase">
                    {comp.category}
                  </Badge>
                  <Badge className={`text-[9px] font-bold uppercase ${
                    comp.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {comp.status}
                  </Badge>
                </div>
                <CardTitle className="text-lg line-clamp-1">{comp.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">{comp.description}</p>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center text-[10px] font-bold">
                      {comp.submittedBy?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-[10px] font-bold">{comp.submittedBy}</p>
                      <p className="text-[8px] text-muted-foreground uppercase tracking-widest">{comp.submitterRole}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {comp.timestamp?.toDate ? new Date(comp.timestamp.toDate()).toLocaleDateString() : 'Today'}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

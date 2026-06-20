
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Megaphone, 
  Plus, 
  Search, 
  Clock, 
  Trash2, 
  Send,
  Loader2
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, addDoc, serverTimestamp, orderBy, deleteDoc, doc } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

export default function BroadcastCenter() {
  const { user } = useUser();
  const db = useFirestore();
  const [isAdding, setIsAdding] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const q = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "announcements"), orderBy("timestamp", "desc"));
  }, [db, user?.schoolId]);

  const { data: announcements, loading } = useCollection(q);

  const canManage = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Principal';

  const handlePost = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user?.schoolId) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const postData = {
      title: formData.get("title") as string,
      content: formData.get("content") as string,
      category: formData.get("category") as string,
      postedBy: user.name || user.email,
      timestamp: serverTimestamp(),
      schoolId: user.schoolId
    };

    const collRef = collection(db, "schools", user.schoolId, "announcements");
    addDoc(collRef, postData)
      .then(() => {
        setIsAdding(false);
        setSubmitting(false);
        toast({ title: "Broadcast Published", description: "Announcement is now live across all portals." });
      })
      .catch(async (e) => {
        setSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: collRef.path,
          operation: 'create',
          requestResourceData: postData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handleDelete = (id: string) => {
    if (!db || !user?.schoolId) return;
    const docRef = doc(db, "schools", user.schoolId, "announcements", id);
    deleteDoc(docRef)
      .then(() => {
        toast({ title: "Broadcast Removed" });
      })
      .catch(async (e) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const filtered = announcements?.filter(a => 
    a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.content?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Broadcast Center</h1>
          <p className="text-muted-foreground text-lg">Official institutional announcements and event notifications.</p>
        </div>
        {canManage && (
          <Button 
            className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Announcement
          </Button>
        )}
      </div>

      {isAdding && (
        <Card className="border-none shadow-2xl bg-card rounded-[2.5rem] animate-in slide-in-from-top-4">
          <CardHeader className="bg-primary/5 p-10">
            <CardTitle className="text-2xl font-headline font-bold">Create Broadcast</CardTitle>
            <CardDescription>Publish updates to all students, parents, and faculty.</CardDescription>
          </CardHeader>
          <CardContent className="p-10">
            <form onSubmit={handlePost} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Title</label>
                  <Input name="title" required placeholder="Announcement headline" className="h-12 bg-muted/30 border-none rounded-xl" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</label>
                  <select name="category" className="w-full h-12 bg-muted/30 border-none rounded-xl px-4 text-sm font-bold">
                    <option>General</option>
                    <option>Academic</option>
                    <option>Examination</option>
                    <option>Sports</option>
                    <option>Emergency</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Content</label>
                <Textarea name="content" required placeholder="Detailed message..." className="min-h-[200px] bg-muted/30 border-none rounded-2xl" />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="submit" className="flex-1 h-14 bg-primary font-bold rounded-2xl shadow-xl shadow-primary/20" disabled={submitting}>
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                  Publish Announcement
                </Button>
                <Button type="button" variant="ghost" className="h-14 px-10 font-bold rounded-2xl" onClick={() => setIsAdding(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search archives..." 
          className="pl-12 h-12 bg-white border-none shadow-sm rounded-xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-40 animate-pulse bg-muted/50 border-none rounded-3xl" />
          ))
        ) : filtered?.length === 0 ? (
          <div className="py-32 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
            <Megaphone className="h-20 w-20 text-slate-100 mx-auto mb-6" />
            <h3 className="text-2xl font-headline font-bold text-slate-300">No active broadcasts found</h3>
          </div>
        ) : (
          filtered?.map((ann: any) => (
            <Card key={ann.id} className="border-none shadow-xl bg-card rounded-[2.5rem] overflow-hidden group hover:shadow-2xl transition-all">
              <CardHeader className="p-8 pb-4 flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Megaphone className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{ann.title}</CardTitle>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">{ann.category} • Posted by {ann.postedBy}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="border-slate-100 text-slate-400 font-bold text-[9px] uppercase h-7 px-3 rounded-lg">
                    <Clock className="h-3 w-3 mr-1" />
                    {ann.timestamp?.toDate ? new Date(ann.timestamp.toDate()).toLocaleDateString() : 'Just now'}
                  </Badge>
                  {canManage && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(ann.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-4">
                <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{ann.content}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

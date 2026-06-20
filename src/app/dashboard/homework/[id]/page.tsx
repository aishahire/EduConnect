
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Clock, 
  FileText, 
  Send, 
  User, 
  Download, 
  GraduationCap,
  Loader2,
  Paperclip,
  CheckCircle2
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useDoc, useUser, useFirestore, useCollection, useStorage } from "@/firebase";
import { doc, collection, addDoc, query, where, orderBy } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { toast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

export default function HomeworkDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const storage = useStorage();
  
  const [submissionContent, setSubmissionContent] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [submissionAttachments, setSubmissionAttachments] = React.useState<{ name: string, url: string }[]>([]);

  const homeworkRef = React.useMemo(() => {
    if (!db || !user?.schoolId || !id) return null;
    return doc(db, "schools", user.schoolId, "homework", id as string);
  }, [db, user?.schoolId, id]);

  const { data: homework, loading: loadingHomework } = useDoc(homeworkRef);

  const submissionsQuery = React.useMemo(() => {
    if (!db || !user?.schoolId || !id) return null;
    
    if (user.role === 'Student') {
      return query(
        collection(db, "schools", user.schoolId, "submissions"),
        where("homeworkId", "==", id),
        where("studentId", "==", user.uid)
      );
    }
    
    return query(
      collection(db, "schools", user.schoolId, "submissions"),
      where("homeworkId", "==", id),
      orderBy("submittedAt", "desc")
    );
  }, [db, user?.schoolId, id, user?.uid, user?.role]);

  const { data: submissions, loading: loadingSubmissions } = useCollection(submissionsQuery);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user?.schoolId || !storage) return;

    setUploading(true);
    const newAttachments = [...submissionAttachments];
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `schools/${user.schoolId}/submissions/${user.uid}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        newAttachments.push({ name: file.name, url });
      }
      setSubmissionAttachments(newAttachments);
      toast({ title: "Files Staged", description: "Attachments added to your submission." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Upload Error", description: "Could not attach files." });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmission = () => {
    if (!db || !user?.schoolId || !id || !submissionContent) return;
    setSubmitting(true);

    const submissionData = {
      homeworkId: id as string,
      studentId: user.uid,
      studentName: user.name || user.email,
      content: submissionContent,
      attachments: submissionAttachments.map(a => a.url),
      status: "Submitted",
      submittedAt: new Date().toISOString(),
    };

    const collRef = collection(db, "schools", user.schoolId, "submissions");
    addDoc(collRef, submissionData)
      .then(() => {
        setSubmitting(false);
        setSubmissionContent("");
        setSubmissionAttachments([]);
        toast({ title: "Homework Submitted", description: "Your assignment has been sent to the teacher." });
      })
      .catch(async (e) => {
        setSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: collRef.path,
          operation: 'create',
          requestResourceData: submissionData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  if (loadingHomework) {
    return (
      <div className="py-20 text-center animate-pulse">Retrieving Assignment Data...</div>
    );
  }

  const mySubmission = user?.role === 'Student' ? submissions?.[0] : null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-headline font-bold text-slate-900">{homework?.title}</h1>
          <p className="text-muted-foreground">{homework?.subjectName} • {homework?.class}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
            <CardHeader className="bg-primary/5 p-8">
              <div className="flex items-center justify-between mb-4">
                <Badge className="bg-primary text-white font-bold px-4 py-1 rounded-full uppercase tracking-widest text-[10px]">
                  Assignment Instructions
                </Badge>
                <div className="flex items-center gap-2 text-muted-foreground font-bold text-xs uppercase tracking-widest">
                  <Clock className="h-4 w-4" />
                  Due: {homework?.dueDate ? new Date(homework.dueDate).toLocaleString() : 'TBA'}
                </div>
              </div>
              <CardTitle className="text-2xl font-headline font-bold">{homework?.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="prose prose-slate max-w-none">
                <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{homework?.description}</p>
              </div>
              
              {homework?.attachments?.length > 0 && (
                <div className="space-y-3 pt-6 border-t">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Reference Materials</p>
                  <div className="flex flex-wrap gap-3">
                    {homework.attachments.map((url: string, i: number) => (
                      <Button key={i} variant="outline" className="rounded-xl h-12 bg-muted/20 border-none group" asChild>
                        <a href={url} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4 mr-2 group-hover:text-primary transition-colors" />
                          <span className="text-sm font-bold">Document {i + 1}</span>
                        </a>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {user?.role === 'Student' && (
            <Card className="border-none shadow-2xl bg-card rounded-3xl overflow-hidden">
              <CardHeader className="p-8">
                <CardTitle className="flex items-center gap-3">
                  <Send className="h-5 w-5 text-primary" />
                  {mySubmission ? "Your Submission" : "Submit Your Work"}
                </CardTitle>
                <CardDescription>
                  {mySubmission 
                    ? `Submitted on ${new Date(mySubmission.submittedAt).toLocaleString()}` 
                    : "Provide your answers and any required file uploads below."}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                {mySubmission ? (
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-muted/30 border-none">
                      <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{mySubmission.content}</p>
                    </div>
                    
                    {mySubmission.attachments?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {mySubmission.attachments.map((url: string, i: number) => (
                          <Badge key={i} variant="secondary" className="px-3 py-1 font-bold rounded-lg cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors">
                            Attachment {i+1}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {mySubmission.status === 'Graded' && (
                      <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 space-y-3 animate-in fade-in zoom-in-95">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Teacher Feedback</p>
                          <Badge className="bg-primary text-white font-bold">Grade: {mySubmission.grade}</Badge>
                        </div>
                        <p className="text-sm font-medium leading-relaxed italic">"{mySubmission.feedback}"</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Textarea 
                      placeholder="Type your response here..." 
                      className="min-h-[200px] bg-muted/20 border-none rounded-2xl resize-none focus-visible:ring-1 focus-visible:ring-primary/30"
                      value={submissionContent}
                      onChange={(e) => setSubmissionContent(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-2">
                      {submissionAttachments.map((file, i) => (
                        <Badge key={i} variant="outline" className="px-3 py-1 rounded-lg border-primary/20 text-primary">
                          {file.name}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center gap-4">
                      <Button 
                        variant="outline" 
                        className="rounded-xl h-12 border-dashed border-2 px-6 font-bold"
                        asChild
                      >
                        <label className="cursor-pointer">
                          <Paperclip className="h-4 w-4 mr-2" />
                          {uploading ? "Uploading..." : "Attach Files"}
                          <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                        </label>
                      </Button>
                      <Button 
                        className="flex-1 h-12 bg-primary hover:bg-primary/90 rounded-xl font-bold shadow-lg shadow-primary/20"
                        disabled={submitting || uploading || !submissionContent}
                        onClick={handleSubmission}
                      >
                        {submitting ? "Sending..." : "Submit Assignment"}
                        <Send className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {user?.role === 'Teacher' && (
            <Card className="border-none shadow-xl bg-card rounded-3xl overflow-hidden">
              <CardHeader className="p-8 flex flex-row items-center justify-between border-b">
                <div>
                  <CardTitle className="text-xl">Submission Log</CardTitle>
                  <CardDescription>Track student progress and grade completions.</CardDescription>
                </div>
                <Badge className="bg-muted text-muted-foreground font-bold">
                  {submissions?.length || 0} Total
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                {loadingSubmissions ? (
                  <div className="py-10 text-center animate-pulse">Syncing Submission Records...</div>
                ) : submissions?.length === 0 ? (
                  <div className="py-20 text-center text-muted-foreground">
                    <GraduationCap className="h-10 w-10 mx-auto mb-4 opacity-10" />
                    <p className="font-bold uppercase tracking-widest text-[10px]">No submissions yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-muted/50">
                    {submissions?.map((sub: any) => (
                      <div key={sub.id} className="p-6 flex items-center justify-between hover:bg-muted/5 transition-colors">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {sub.studentName?.[0] || 'S'}
                          </div>
                          <div>
                            <p className="text-sm font-bold">{sub.studentName}</p>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                              {new Date(sub.submittedAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={sub.status === 'Graded' ? 'default' : 'secondary'} className="text-[9px] uppercase tracking-tighter">
                            {sub.status}
                          </Badge>
                          <Button variant="ghost" size="sm" className="h-9 rounded-xl font-bold text-primary">
                            Review & Grade
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-xl bg-card rounded-3xl p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Instructor Profile</h3>
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                <User className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm font-bold">{homework?.teacherName}</p>
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Faculty Advisor</p>
              </div>
            </div>
          </Card>

          <Card className="border-none shadow-xl bg-card rounded-3xl p-6">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Academic Context</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Class</span>
                <span className="text-xs font-bold">{homework?.class}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Subject</span>
                <span className="text-xs font-bold">{homework?.subjectName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Complexity</span>
                <Badge variant="outline" className="text-[9px] uppercase">Standard</Badge>
              </div>
            </div>
          </Card>

          {user?.role === 'Student' && mySubmission && (
            <Card className="border-none shadow-xl bg-card rounded-3xl p-6 border-l-4 border-green-500">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <h3 className="text-sm font-bold">Submission Confirmed</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your work has been safely recorded in the school registry. You will be notified once the faculty advisor provides feedback.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

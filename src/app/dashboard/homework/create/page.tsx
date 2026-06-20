"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useCollection, useStorage } from "@/firebase";
import { collection, addDoc, serverTimestamp, query } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { toast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Paperclip, Loader2, Sparkles, Wand2 } from "lucide-react";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";
import { generateHomeworkAI } from "@/ai/flows/homework-generation-flow";

const CLASSES = [
  "1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard",
  "6th Standard", "7th Standard", "8th Standard", "9th Standard", "10th Standard",
  "11th Standard", "12th Standard"
];

const homeworkSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Provide a detailed description"),
  subjectId: z.string().min(1, "Select a subject"),
  class: z.string().min(1, "Target class is required"),
  dueDate: z.string().min(1, "Set a deadline"),
  topic: z.string().min(2, "Enter a topic for AI generation"),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
});

export default function CreateHomeworkPage() {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const storage = useStorage();
  const [submitting, setSubmitting] = React.useState(false);
  const [generating, setGenerating] = React.useState(false);
  const [attachments, setAttachments] = React.useState<{ name: string, url: string }[]>([]);
  const [uploading, setUploading] = React.useState(false);

  const form = useForm<z.infer<typeof homeworkSchema>>({
    resolver: zodResolver(homeworkSchema),
    defaultValues: {
      title: "",
      description: "",
      subjectId: "",
      class: "10th Standard",
      dueDate: "",
      topic: "",
      difficulty: "Intermediate",
    },
  });

  const subjectsQuery = React.useMemo(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "subjects"));
  }, [db, user?.schoolId]);

  const { data: subjects } = useCollection(subjectsQuery);

  const handleAIGenerate = async () => {
    const topic = form.getValues("topic");
    const subjectId = form.getValues("subjectId");
    const difficulty = form.getValues("difficulty");
    const gradeLevel = form.getValues("class");

    if (!topic || !subjectId) {
      toast({ variant: "destructive", title: "Missing Context", description: "Please select a subject and enter a topic for AI generation." });
      return;
    }

    setGenerating(true);
    try {
      const subject = subjects?.find(s => s.id === subjectId)?.name || "General";
      const result = await generateHomeworkAI({
        topic,
        subject,
        difficulty,
        gradeLevel,
      });
      
      form.setValue("title", result.title);
      form.setValue("description", `${result.description}\n\nTasks:\n${result.tasks.map((t, i) => `${i+1}. ${t}`).join('\n')}`);
      toast({ title: "AI Generation Complete", description: "Assignment content has been drafted." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "AI Error", description: "Could not generate content at this time." });
    } finally {
      setGenerating(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !user?.schoolId || !storage) return;

    setUploading(true);
    const newAttachments = [...attachments];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const storageRef = ref(storage, `schools/${user.schoolId}/homework/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        newAttachments.push({ name: file.name, url });
      }
      setAttachments(newAttachments);
      toast({ title: "Files Uploaded", description: `Successfully added ${files.length} attachments.` });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload one or more files." });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (values: z.infer<typeof homeworkSchema>) => {
    if (!db || !user?.schoolId) return;
    setSubmitting(true);

    const selectedSubject = subjects?.find(s => s.id === values.subjectId);
    
    const homeworkData = {
      title: values.title,
      description: values.description,
      subjectId: values.subjectId,
      class: values.class,
      dueDate: values.dueDate,
      subjectName: selectedSubject?.name || "General",
      teacherId: user.uid,
      teacherName: user.name || user.email,
      attachments: attachments.map(a => a.url),
      createdAt: new Date().toISOString(),
      schoolId: user.schoolId,
    };

    const collRef = collection(db, "schools", user.schoolId, "homework");
    addDoc(collRef, homeworkData)
      .then(() => {
        setSubmitting(false);
        toast({
          title: "Assignment Published",
          description: `Homework for ${values.class} has been assigned successfully.`,
        });
        router.push("/dashboard/homework");
      })
      .catch(async (e) => {
        setSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: collRef.path,
          operation: 'create',
          requestResourceData: homeworkData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-headline font-bold text-slate-900">Assignment Architect</h1>
            <p className="text-muted-foreground">Distribute academic tasks with Gemini-powered assistance.</p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <Card className="border-none shadow-xl bg-card rounded-[2rem] overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b border-primary/10">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 font-headline">
                      <Sparkles className="h-5 w-5 text-primary" /> AI Draft Engine
                    </CardTitle>
                    <Badge variant="outline" className="bg-white border-primary/20 text-primary font-bold">Genkit v1.x</Badge>
                  </div>
                  <CardDescription>Enter a topic and let Gemini draft the assignment instructions and tasks.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="topic"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Target Topic</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Photosynthesis, Quadratic Equations" {...field} className="h-12 bg-muted/30 border-none rounded-xl font-bold" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="difficulty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Rigour Level</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl font-bold">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl">
                              <SelectItem value="Beginner">Beginner</SelectItem>
                              <SelectItem value="Intermediate">Intermediate</SelectItem>
                              <SelectItem value="Advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button 
                    type="button" 
                    onClick={handleAIGenerate} 
                    disabled={generating}
                    className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-xl shadow-slate-900/10"
                  >
                    {generating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Wand2 className="h-4 w-4 mr-2" />}
                    Generate Assignment Content
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl bg-card rounded-[2rem] overflow-hidden">
                <CardHeader className="bg-slate-50 border-b p-8">
                  <CardTitle className="text-lg">Assignment Details</CardTitle>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold uppercase tracking-widest">Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Chapter 4: Calculus Exercises" {...field} className="h-12 bg-muted/30 border-none rounded-xl" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold uppercase tracking-widest">Instructions & Tasks</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Detail the steps students need to take..." 
                            className="min-h-[300px] bg-muted/30 border-none rounded-2xl resize-none p-6 text-lg leading-relaxed focus-visible:ring-1" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-none shadow-xl bg-card rounded-[2rem] p-8">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6">Logistics</h3>
                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="subjectId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-bold uppercase tracking-widest">Subject Context</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl">
                              <SelectValue placeholder="Select Subject" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {subjects?.map(s => (
                              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="class"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-bold uppercase tracking-widest">Cohort Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl">
                              <SelectValue placeholder="Select Class" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl">
                            {CLASSES.map((cls) => (
                              <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-bold uppercase tracking-widest">Submission Deadline</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} className="h-12 bg-muted/30 border-none rounded-xl" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Card>

              <Card className="border-none shadow-xl bg-card rounded-[2rem] p-8">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Materials</h3>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {attachments.map((file, i) => (
                      <Badge key={i} variant="secondary" className="px-3 py-1 font-bold rounded-lg border-primary/10">
                        <Paperclip className="h-3 w-3 mr-1" />
                        {file.name.slice(0, 10)}...
                      </Badge>
                    ))}
                  </div>
                  <label className={`flex flex-col items-center justify-center h-24 border-2 border-dashed rounded-2xl cursor-pointer hover:bg-muted/30 transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {uploading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <Paperclip className="h-6 w-6 text-slate-300" />}
                    <span className="mt-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Add Resources</span>
                    <input type="file" multiple className="hidden" onChange={handleFileUpload} />
                  </label>
                </div>
              </Card>

              <Button 
                type="submit" 
                className="w-full h-16 bg-primary hover:bg-primary/90 text-lg font-bold shadow-2xl shadow-primary/30 rounded-[1.5rem]"
                disabled={submitting || uploading}
              >
                {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Save className="h-5 w-5 mr-2" />}
                Publish Assignment
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}

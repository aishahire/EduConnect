"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  AlertCircle, 
  ShieldAlert, 
  Plus, 
  Search,
  MessageCircle,
  Clock,
  CheckCircle2,
  ArrowRight,
  FileText,
  Sparkles,
  Loader2,
  Gavel
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, addDoc, serverTimestamp } from "firebase/firestore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categorizeIncidentSeverity, IncidentSeverityCategorizationOutput } from "@/ai/flows/incident-severity-categorization";

export default function IncidentsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [description, setDescription] = React.useState("");
  const [severity, setSeverity] = React.useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [category, setCategory] = React.useState("Behavioral");
  const [submitting, setSubmitting] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [aiInsight, setAiInsight] = React.useState<IncidentSeverityCategorizationOutput | null>(null);

  const logsQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(
      collection(db, "schools", user.schoolId, "incidents"), 
      orderBy("timestamp", "desc"),
      limit(20)
    );
  }, [db, user?.schoolId]);

  const { data: logs, loading } = useCollection(logsQ);

  const handleAIAnalyze = async () => {
    if (!description.trim() || analyzing) return;
    setAnalyzing(true);
    try {
      const result = await categorizeIncidentSeverity({
        incidentDescription: description,
        studentGradeLevel: 10, // Default for testing, could be dynamic
      });
      setAiInsight(result);
      setSeverity(result.severityCategory as any);
      toast({ title: "AI Assessment Complete", description: "Severity and suggested actions have been analyzed." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "AI Unavailable" });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!description || !db || !user?.schoolId) return;
    setSubmitting(true);
    
    const reportData = {
      description,
      severity,
      category,
      studentName: "Registry Log",
      status: "Reported",
      aiRationale: aiInsight?.reasoning || null,
      suggestedAction: aiInsight?.suggestedAction || null,
      timestamp: serverTimestamp(),
      schoolId: user.schoolId,
      reportedBy: user.name || user.email
    };

    try {
      await addDoc(collection(db, "schools", user.schoolId, "incidents"), reportData);
      toast({ title: "Incident Logged", description: "The record has been filed for administrative review." });
      setDescription("");
      setAiInsight(null);
    } catch (e) {
      toast({ variant: "destructive", title: "Sync Error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold">Discipline & Conduct</h1>
          <p className="text-muted-foreground text-lg">Institutional reporting and behavioral record management.</p>
        </div>
        <Button variant="outline" className="h-11 rounded-xl border-slate-200 text-slate-600 font-bold">
          <Clock className="h-4 w-4 mr-2" /> View Archived Logs
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <Card className="xl:col-span-1 border-none bg-white shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="bg-slate-900 text-white p-8">
            <CardTitle className="flex items-center gap-3 font-headline">
              <Gavel className="h-6 w-6 text-primary" />
              File Incident Report
            </CardTitle>
            <CardDescription className="text-slate-400">Document disciplinary matters for the permanent record.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <div className="space-y-3">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Detailed Narrative</Label>
              <div className="relative">
                <Textarea 
                  placeholder="Describe the incident in detail..." 
                  className="min-h-[220px] bg-slate-50 border-none rounded-2xl p-6 text-sm leading-relaxed shadow-inner resize-none focus-visible:ring-1 focus-visible:ring-primary/30"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <Button 
                  size="sm" 
                  onClick={handleAIAnalyze}
                  disabled={analyzing || !description.trim()}
                  className="absolute bottom-4 right-4 bg-white hover:bg-slate-50 text-slate-900 border shadow-sm rounded-xl font-bold h-9"
                >
                  {analyzing ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Sparkles className="h-3 w-3 text-primary mr-2" />}
                  AI Assess
                </Button>
              </div>
            </div>

            {aiInsight && (
              <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 space-y-3 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Gemini Assessment</p>
                  <Badge className="bg-primary text-white font-bold">{aiInsight.severityCategory} Severity</Badge>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">"{aiInsight.reasoning}"</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Behavioral">Behavioral</SelectItem>
                    <SelectItem value="Academic">Academic</SelectItem>
                    <SelectItem value="Attendance">Attendance</SelectItem>
                    <SelectItem value="Integrity">Integrity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Set Severity</Label>
                <Select value={severity} onValueChange={(v: any) => setSeverity(v)}>
                  <SelectTrigger className="h-12 bg-muted/30 border-none rounded-xl font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <Button 
              className="w-full h-14 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 font-bold rounded-2xl text-lg" 
              onClick={handleSubmitReport}
              disabled={submitting || !description}
            >
              {submitting ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ShieldAlert className="h-5 w-5 mr-2" />}
              Commit Official Report
            </Button>
          </CardContent>
        </Card>

        <Card className="xl:col-span-2 shadow-2xl border-none rounded-[3rem] overflow-hidden bg-white">
          <CardHeader className="flex flex-row items-center justify-between border-b p-8">
            <div>
              <CardTitle className="font-headline text-2xl">Recent Incident Logs</CardTitle>
              <CardDescription>Academic year disciplinary records audit trail.</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search logs..." className="pl-10 h-11 bg-muted/30 border-none rounded-xl" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="py-20 text-center animate-pulse uppercase tracking-widest text-[10px] font-bold text-muted-foreground">Retrieving Registry...</div>
            ) : !logs || logs.length === 0 ? (
              <div className="py-32 text-center text-muted-foreground">
                <CheckCircle2 className="h-16 w-16 mx-auto mb-6 opacity-10" />
                <p className="font-bold uppercase tracking-widest text-xs">No active disciplinary logs found</p>
              </div>
            ) : (
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-8 py-5 font-bold text-[10px] uppercase tracking-[0.2em]">Timestamp</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-[0.2em]">Reporter</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-[0.2em]">Category</TableHead>
                    <TableHead className="font-bold text-[10px] uppercase tracking-[0.2em]">Severity</TableHead>
                    <TableHead className="text-right px-8 font-bold text-[10px] uppercase tracking-[0.2em]">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log: any) => (
                    <TableRow key={log.id} className="group hover:bg-slate-50 transition-colors">
                      <TableCell className="px-8 py-5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {log.timestamp?.toDate ? new Date(log.timestamp.toDate()).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }) : "Recently"}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-sm text-slate-900">{log.reportedBy || "Staff"}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none text-[9px] font-bold uppercase tracking-widest px-3 py-1">
                          {log.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          className={`text-[9px] font-bold uppercase tracking-tighter px-3 py-1 border-none ${
                            log.severity === 'Critical' ? 'bg-destructive text-white shadow-lg shadow-destructive/20' : 
                            log.severity === 'High' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {log.severity}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <div className="flex items-center justify-end gap-3">
                          <div className={`h-2 w-2 rounded-full ${log.status === 'Resolved' ? 'bg-green-500 shadow-lg shadow-green-200' : 'bg-amber-400'}`} />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{log.status}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
            <div className="p-8 border-t flex justify-center bg-slate-50/50">
              <Button variant="ghost" size="sm" className="text-xs font-bold text-slate-400 hover:text-primary rounded-xl px-8">
                View Comprehensive History <ArrowRight className="ml-2 h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useUser, useFirestore, useCollection } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  ArrowLeft, 
  Printer, 
  Download, 
  Sparkles, 
  Trophy, 
  TrendingUp, 
  FileText,
  ShieldCheck
} from "lucide-react";
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar, 
  ResponsiveContainer
} from "recharts";

export default function StudentReportCardPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const studentRef = React.useMemo(() => {
    if (!db || !user?.schoolId || !id) return null;
    return doc(db, "schools", user.schoolId, "students", id as string);
  }, [db, user?.schoolId, id]);

  const { data: student, loading: loadingStudent } = useDoc(studentRef);

  const marksQuery = React.useMemo(() => {
    if (!db || !user?.schoolId || !id) return null;
    return query(
      collection(db, "schools", user.schoolId, "marks"),
      where("studentId", "==", id as string)
    );
  }, [db, user?.schoolId, id]);

  const { data: marks, loading: loadingMarks } = useCollection(marksQuery);

  const radarData = React.useMemo(() => {
    if (!marks?.length) return [];
    return marks.map(m => ({
      subject: m.subjectName,
      score: m.score,
      fullMark: m.maxScore
    }));
  }, [marks]);

  const totalScore = marks?.reduce((sum, m) => sum + (m.score || 0), 0) || 0;
  const totalMaxPossible = marks?.reduce((sum, m) => sum + (m.maxScore || 100), 0) || 0;
  const avgPercentage = totalMaxPossible > 0 ? (totalScore / totalMaxPossible) * 100 : 0;

  if (loadingStudent || loadingMarks) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="h-12 w-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4" />
      <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Generating Academic Dossier...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="ghost" className="rounded-xl font-bold" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Profile
        </Button>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl font-bold" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" /> Print Report
          </Button>
          <Button className="rounded-xl shadow-lg shadow-primary/20 font-bold bg-primary hover:bg-primary/90">
            <Download className="h-4 w-4 mr-2" /> Export PDF
          </Button>
        </div>
      </div>

      <Card className="border-none shadow-2xl overflow-hidden rounded-3xl bg-card">
        <div className="h-3 bg-gradient-to-r from-primary via-secondary to-primary" />
        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-10 pb-8 border-b">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24 border-4 border-muted shadow-lg">
                <AvatarImage src={student?.profilePhoto} />
                <AvatarFallback className="text-2xl font-bold">{student?.firstName?.[0]}{student?.lastName?.[0]}</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-headline font-bold">{student?.firstName} {student?.lastName}</h1>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-1">
                  {student?.class} • Roll No: {student?.rollNumber}
                </p>
                <div className="flex items-center gap-4 mt-3">
                  <Badge variant="secondary" className="bg-primary/10 text-primary font-bold px-3 py-1">
                    Institutional Record
                  </Badge>
                  <Badge variant="outline" className="border-secondary text-secondary font-bold px-3 py-1">
                    Progress Report
                  </Badge>
                </div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-2">Aggregate Status</p>
              <div className="inline-flex flex-col items-center justify-center h-28 w-28 rounded-full border-4 border-primary/20 bg-primary/5">
                <p className="text-4xl font-headline font-bold text-primary">{avgPercentage.toFixed(1)}%</p>
                <p className="text-[10px] font-bold uppercase text-primary">Overall</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Marksheet Breakdown
                </h3>
                <div className="rounded-2xl border overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50">
                      <tr className="text-left text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                        <th className="px-6 py-4">Subject</th>
                        <th>Score</th>
                        <th>Max</th>
                        <th className="px-6">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {marks?.map((mark: any) => (
                        <tr key={mark.id} className="hover:bg-muted/10 transition-colors">
                          <td className="px-6 py-4 font-bold">{mark.subjectName}</td>
                          <td className="font-semibold">{mark.score}</td>
                          <td className="text-muted-foreground">{mark.maxScore || 100}</td>
                          <td className="px-6">
                            <Badge className={`font-headline font-bold border-none text-white ${mark.score / (mark.maxScore || 100) >= 0.7 ? 'bg-primary' : 'bg-amber-500'}`}>
                              {mark.grade}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                      {(!marks || marks.length === 0) && (
                        <tr>
                          <td colSpan={4} className="py-10 text-center text-muted-foreground text-xs font-bold uppercase tracking-widest">No assessment data found</td>
                        </tr>
                      )}
                      <tr className="bg-muted/20 font-bold">
                        <td className="px-6 py-4">Total Marks</td>
                        <td colSpan={2}>{totalScore} / {totalMaxPossible}</td>
                        <td className="px-6 text-primary">{avgPercentage.toFixed(1)}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 text-white relative overflow-hidden shadow-xl">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-3">
                    <Sparkles className="h-4 w-4" /> AI Remark Engine
                  </div>
                  <p className="text-sm italic leading-relaxed text-slate-300">
                    "{student?.firstName} demonstrates a solid engagement with academic subjects. 
                    The current performance indicators suggest a consistent learning trajectory. 
                    Recommended focus: Review technical subjects and upcoming assessments for sustained excellence."
                  </p>
                </div>
                <div className="absolute -bottom-4 -right-4 h-24 w-24 bg-primary/10 rounded-full blur-2xl" />
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-secondary" /> Mastery Visualization
                </h3>
                <Card className="border-none bg-muted/20 shadow-inner rounded-3xl p-6 h-[400px] flex items-center justify-center">
                  {mounted && radarData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                        <PolarGrid stroke="hsl(var(--muted-foreground))" opacity={0.2} />
                        <PolarAngleAxis dataKey="subject" tick={{fill: '#888', fontSize: 10, fontWeight: 'bold'}} />
                        <Radar
                          name="Performance"
                          dataKey="score"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary))"
                          fillOpacity={0.6}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="text-center text-slate-400 font-bold text-xs uppercase tracking-widest">
                      <TrendingUp className="h-10 w-10 mx-auto mb-4 opacity-20" />
                      Awaiting Assessment Records
                    </div>
                  )}
                </Card>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl border border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-center">
                  <Trophy className="h-6 w-6 text-amber-500 mb-2" />
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Class Level</p>
                  <p className="text-2xl font-headline font-bold">{student?.class || 'N/A'}</p>
                </div>
                <div className="p-4 rounded-2xl border border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-center">
                  <ShieldCheck className="h-6 w-6 text-green-500 mb-2" />
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Presence Rate</p>
                  <p className="text-2xl font-headline font-bold">{student?.attendanceRate}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 pt-8 border-t">
            <div className="text-center">
              <div className="h-px w-24 bg-muted mx-auto mb-2" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Class Teacher</p>
            </div>
            <div className="text-center">
              <div className="h-px w-24 bg-muted mx-auto mb-2" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Controller of Exams</p>
            </div>
            <div className="text-center">
              <div className="h-px w-24 bg-muted mx-auto mb-2" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Principal</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

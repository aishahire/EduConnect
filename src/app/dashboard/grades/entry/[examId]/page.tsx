"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  ArrowLeft, 
  Save, 
  Users,
  Search,
  AlertCircle
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useCollection, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase";
import { collection, query, writeBatch, doc, serverTimestamp, where } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

const CLASSES = [
  "1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard",
  "6th Standard", "7th Standard", "8th Standard", "9th Standard", "10th Standard",
  "11th Standard", "12th Standard"
];

export default function MarksEntryPage() {
  const router = useRouter();
  const { examId } = useParams();
  const { user } = useUser();
  const db = useFirestore();
  
  const [selectedClass, setSelectedClass] = React.useState("10th Standard");
  const [subjectName, setSubjectName] = React.useState("");
  const [maxScore, setMaxScore] = React.useState<number>(100);
  const [marks, setMarks] = React.useState<Record<string, number | "">>({});
  const [remarks, setRemarks] = React.useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  const examRef = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !examId) return null;
    return doc(db, "schools", user.schoolId, "exams", examId as string);
  }, [db, user?.schoolId, examId]);

  const { data: exam } = useDoc(examRef);

  const studentsQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !selectedClass) return null;
    return query(
      collection(db, "schools", user.schoolId, "students"),
      where("class", "==", selectedClass)
    );
  }, [db, user?.schoolId, selectedClass]);

  const { data: students, loading: loadingStudents } = useCollection(studentsQuery);

  const calculateGrade = (score: number | "" | undefined, totalMax: number) => {
    if (score === "" || score === undefined || totalMax <= 0) return "Pending";
    const percentage = (score / totalMax) * 100;
    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 50) return "D";
    return "F";
  };

  const getBadgeColor = (grade: string) => {
    switch (grade) {
      case 'A+': case 'A': return 'bg-emerald-500 text-white';
      case 'B': case 'C': return 'bg-primary text-white';
      case 'D': return 'bg-amber-500 text-white';
      case 'F': return 'bg-destructive text-white';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleMarkChange = (studentId: string, value: string) => {
    if (value === "") {
      setMarks(prev => ({ ...prev, [studentId]: "" }));
      return;
    }
    const numValue = parseFloat(value);
    setMarks(prev => ({ ...prev, [studentId]: isNaN(numValue) ? "" : numValue }));
  };

  const handleRemarkChange = (studentId: string, value: string) => {
    setRemarks(prev => ({ ...prev, [studentId]: value }));
  };

  const handleSubmit = () => {
    if (!db || !user?.schoolId || !students || !subjectName.trim()) {
      toast({ 
        variant: "destructive", 
        title: "Subject Required", 
        description: "Please enter a Subject Name before committing results." 
      });
      return;
    }
    setIsSubmitting(true);

    const batch = writeBatch(db);
    const marksCollRef = collection(db, "schools", user.schoolId, "marks");

    students.forEach(student => {
      const score = marks[student.id];
      if (score === "" || score === undefined) return; 

      const markData = {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        examId: examId as string,
        examTitle: exam?.title || "Examination",
        subjectName: subjectName.trim(),
        score: score,
        maxScore: maxScore,
        grade: calculateGrade(score, maxScore),
        remarks: remarks[student.id] || "",
        markedBy: user.name || user.email,
        timestamp: serverTimestamp(),
        schoolId: user.schoolId
      };
      
      const markId = `${student.id}_${examId}_${subjectName.trim().replace(/\s+/g, '_')}`;
      const markRef = doc(marksCollRef, markId);
      batch.set(markRef, markData, { merge: true });
    });

    batch.commit()
      .then(() => {
        toast({
          title: "Results Committed",
          description: `Successfully recorded ${subjectName} scores.`,
        });
        router.push("/dashboard/grades");
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: marksCollRef.path,
          operation: 'write',
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const filteredStudents = React.useMemo(() => {
    if (!students) return [];
    return students.filter(s => 
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [students, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-headline font-bold text-slate-900">Marks Entry Terminal</h1>
            <p className="text-muted-foreground text-sm uppercase font-bold tracking-widest">{exam?.title || "Examination"} • Academic Registry</p>
          </div>
        </div>
        <Button 
          className="h-12 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 rounded-xl px-8 font-bold"
          onClick={handleSubmit}
          disabled={isSubmitting || loadingStudents || !subjectName.trim()}
        >
          {isSubmitting ? "Syncing..." : "Commit Results"}
          <Save className="h-4 w-4 ml-2" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl bg-card rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Assessment Parameters</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Class Level</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="h-11 rounded-xl bg-muted/30 border-none font-bold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Subject Name</Label>
                <Input 
                  value={subjectName}
                  onChange={(e) => setSubjectName(e.target.value)}
                  placeholder="e.g. Mathematics"
                  className="h-11 bg-muted/30 border-none rounded-xl font-bold"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Max Marks (Weightage)</Label>
                <Input 
                  type="number" 
                  value={maxScore} 
                  onChange={(e) => setMaxScore(parseInt(e.target.value) || 0)}
                  className="h-11 bg-muted/30 border-none rounded-xl font-bold"
                  min={1}
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Find student entity..." 
              className="pl-12 h-14 bg-card shadow-xl border-none rounded-2xl font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Card className="border-none shadow-2xl bg-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/30">
                  <tr className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-left">
                    <th className="px-8 py-5">Student Entity</th>
                    <th>Obtained (Max {maxScore})</th>
                    <th>Grade</th>
                    <th className="px-8">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/50">
                  {loadingStudents ? (
                    <tr>
                      <td colSpan={4} className="py-20 text-center animate-pulse text-xs font-bold uppercase text-muted-foreground">Assembling Scorecards...</td>
                    </tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-20 text-center text-muted-foreground text-xs uppercase font-bold">No student entities found for this grade level.</td>
                    </tr>
                  ) : (
                    filteredStudents.map((student: any) => {
                      const currentGrade = calculateGrade(marks[student.id], maxScore);
                      return (
                        <tr key={student.id} className="hover:bg-muted/5 transition-colors">
                          <td className="px-8 py-4">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10 border shadow-sm">
                                <AvatarImage src={student.profilePhoto} />
                                <AvatarFallback className="font-bold text-xs bg-primary/5 text-primary">{student.firstName?.[0]}{student.lastName?.[0]}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-sm font-bold text-slate-900">{student.firstName} {student.lastName}</p>
                                <p className="text-[10px] text-muted-foreground font-bold uppercase">ID: {student.rollNumber}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <Input 
                              type="number" 
                              placeholder="-"
                              className="w-24 h-11 bg-muted/20 border-none rounded-xl text-center font-bold"
                              value={marks[student.id] ?? ""}
                              onChange={(e) => handleMarkChange(student.id, e.target.value)}
                              max={maxScore}
                              min={0}
                            />
                          </td>
                          <td className="py-4">
                            <Badge className={`h-11 w-auto min-w-[3rem] flex items-center justify-center rounded-xl text-xs font-bold border-none ${getBadgeColor(currentGrade)}`}>
                              {currentGrade}
                            </Badge>
                          </td>
                          <td className="px-8 py-4">
                            <Input 
                              placeholder="Add observation..."
                              className="h-11 bg-muted/20 border-none rounded-xl"
                              value={remarks[student.id] || ""}
                              onChange={(e) => handleRemarkChange(student.id, e.target.value)}
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
          {!subjectName.trim() && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 flex items-center gap-3 text-amber-800 text-sm font-medium">
              <AlertCircle className="h-5 w-5" />
              Specify a Subject Name in the assessment panel to enable results committing.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

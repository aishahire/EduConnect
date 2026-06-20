"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  CheckCircle2, 
  XCircle, 
  Clock, 
  Users,
  Search
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCollection, useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, writeBatch, doc, serverTimestamp, where } from "firebase/firestore";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

const CLASSES = [
  "1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard",
  "6th Standard", "7th Standard", "8th Standard", "9th Standard", "10th Standard",
  "11th Standard", "12th Standard"
];

export default function MarkAttendancePage() {
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();
  const [selectedClass, setSelectedClass] = React.useState("10th Standard");
  const [selectedDate, setSelectedDate] = React.useState("");
  const [attendance, setAttendance] = React.useState<Record<string, 'present' | 'absent' | 'late'>>({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState("");

  React.useEffect(() => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  }, []);

  const studentsQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(
      collection(db, "schools", user.schoolId, "students"),
      where("class", "==", selectedClass)
    );
  }, [db, user?.schoolId, selectedClass]);

  const { data: students, loading: loadingStudents } = useCollection(studentsQuery);

  React.useEffect(() => {
    if (students) {
      const initialMap: Record<string, 'present' | 'absent' | 'late'> = {};
      students.forEach(s => {
        initialMap[s.id] = 'present';
      });
      setAttendance(initialMap);
    }
  }, [students]);

  const handleStatusChange = (studentId: string, status: 'present' | 'absent' | 'late') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSubmit = () => {
    if (!db || !user?.schoolId || !students) return;
    setIsSubmitting(true);

    const batch = writeBatch(db);
    const logRef = collection(db, "schools", user.schoolId, "attendance");

    students.forEach(student => {
      const recordRef = doc(logRef);
      const data = {
        studentId: student.id,
        studentName: `${student.firstName} ${student.lastName}`,
        class: selectedClass,
        date: selectedDate,
        status: attendance[student.id] || 'present',
        markedBy: user.name || user.email,
        timestamp: serverTimestamp(),
      };
      batch.set(recordRef, data);
    });

    batch.commit()
      .then(() => {
        toast({
          title: "Attendance Recorded",
          description: `Successfully marked attendance for ${students.length} students.`,
        });
        router.push("/dashboard/attendance");
      })
      .catch(async (e) => {
        const permissionError = new FirestorePermissionError({
          path: logRef.path,
          operation: 'create',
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
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-headline font-bold text-slate-900">Daily Roll Call</h1>
            <p className="text-muted-foreground text-sm uppercase font-bold tracking-widest">Manual Attendance Entry</p>
          </div>
        </div>
        <Button 
          className="h-12 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 rounded-xl px-8 font-bold"
          onClick={handleSubmit}
          disabled={isSubmitting || loadingStudents || !students?.length}
        >
          {isSubmitting ? "Syncing..." : "Submit Records"}
          <Save className="h-4 w-4 ml-2" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-xl bg-card rounded-2xl p-6">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Registry Config</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Class Level</label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger className="h-12 rounded-xl bg-muted/30 border-none font-bold">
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
                <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Log Date</label>
                <Input 
                  type="date" 
                  className="h-12 rounded-xl bg-muted/30 border-none font-bold"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Find student..." 
              className="pl-12 h-14 bg-card shadow-xl border-none rounded-2xl font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Card className="border-none shadow-2xl bg-card rounded-2xl overflow-hidden">
            <CardContent className="p-0">
              {loadingStudents ? (
                <div className="py-20 text-center text-muted-foreground animate-pulse font-bold text-xs uppercase">Assembling Roster...</div>
              ) : filteredStudents.length === 0 ? (
                <div className="py-20 text-center text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-10" />
                  <p className="font-bold text-xs uppercase">No student entities found</p>
                </div>
              ) : (
                <div className="divide-y divide-muted/50">
                  {filteredStudents.map((student) => (
                    <div key={student.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-muted/5 transition-colors">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-12 w-12 border shadow-sm">
                          <AvatarImage src={student.profilePhoto} />
                          <AvatarFallback className="font-bold bg-primary/5 text-primary text-xs">{student.firstName?.[0]}{student.lastName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{student.firstName} {student.lastName}</p>
                          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Roll: {student.rollNumber}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button 
                          variant={attendance[student.id] === 'present' ? 'default' : 'outline'}
                          size="sm"
                          className={`rounded-xl h-10 px-4 font-bold ${attendance[student.id] === 'present' ? 'bg-green-600 hover:bg-green-700' : 'text-green-600 border-green-200'}`}
                          onClick={() => handleStatusChange(student.id, 'present')}
                        >
                          Present
                        </Button>
                        <Button 
                          variant={attendance[student.id] === 'absent' ? 'destructive' : 'outline'}
                          size="sm"
                          className={`rounded-xl h-10 px-4 font-bold ${attendance[student.id] === 'absent' ? '' : 'text-destructive border-destructive/20'}`}
                          onClick={() => handleStatusChange(student.id, 'absent')}
                        >
                          Absent
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
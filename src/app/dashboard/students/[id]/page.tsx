"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { useDoc, useUser, useFirestore, useCollection } from "@/firebase";
import { doc, collection, query, where, limit, orderBy } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  GraduationCap, 
  User, 
  ShieldCheck,
  Pencil,
  FileText,
  TrendingUp,
  Clock,
  AlertCircle,
  Download,
  BookOpen,
  History,
  CheckCircle2,
  Info
} from "lucide-react";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useUser();
  const db = useFirestore();

  const studentRef = React.useMemo(() => 
    db && user?.schoolId && id ? doc(db, "schools", user.schoolId, "students", id as string) : null,
  [db, user?.schoolId, id]);

  const { data: student, loading } = useDoc(studentRef);

  const marksQuery = React.useMemo(() => 
    db && user?.schoolId && id ? query(
      collection(db, "schools", user.schoolId, "marks"), 
      where("studentId", "==", id as string),
      orderBy("timestamp", "desc")
    ) : null,
  [db, user?.schoolId, id]);

  const { data: marks } = useCollection(marksQuery);

  if (loading) return (
    <div className="py-32 flex flex-col items-center justify-center space-y-4">
      <div className="w-16 h-16 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Assembling Profile Registry...</p>
    </div>
  );

  if (!student) return (
    <div className="py-20 text-center">
      <h2 className="text-2xl font-headline font-bold mb-4">Student record not found.</h2>
      <Button onClick={() => router.back()} variant="outline">Return to Portal</Button>
    </div>
  );

  const isStaff = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Principal' || user?.role === 'Teacher';

  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl hover:bg-white shadow-sm" onClick={() => router.back()}>
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-4xl font-headline font-bold text-slate-900">{student.firstName} {student.lastName}</h1>
            <div className="flex items-center gap-3 mt-1.5">
              <Badge className="bg-primary/10 text-primary font-bold border-none px-3 py-1 rounded-full uppercase tracking-widest text-[9px]">{student.class} - {student.section}</Badge>
              <div className="h-1 w-1 rounded-full bg-slate-300" />
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Roll No: {student.rollNumber}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 font-bold hover:shadow-lg transition-all" asChild>
            <Link href={`/dashboard/students/${id}/report-card`}>
              <FileText className="h-4 w-4 mr-2" /> Digital Report Card
            </Link>
          </Button>
          {isStaff && (
            <Button className="h-12 px-8 rounded-2xl bg-primary shadow-2xl shadow-primary/30 font-bold" asChild>
              <Link href={`/dashboard/students/${id}/edit`}>
                <Pencil className="h-4 w-4 mr-2" /> Edit Records
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-primary via-primary/80 to-secondary" />
            <CardContent className="-mt-16 flex flex-col items-center p-8 text-center">
              <Avatar className="h-40 w-40 border-[10px] border-white shadow-2xl">
                <AvatarImage src={student.profilePhoto} />
                <AvatarFallback className="text-5xl font-bold bg-primary/10 text-primary">{student.firstName?.[0]}{student.lastName?.[0]}</AvatarFallback>
              </Avatar>
              <div className="mt-6 space-y-4 w-full">
                <div className="space-y-1">
                  <h3 className="text-xl font-headline font-bold text-slate-900">{student.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Academic Entity</p>
                </div>
                <div className="pt-4 border-t border-slate-50 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 font-medium">Status</span>
                    <Badge className={`${
                      student.status === 'Excellent' ? 'bg-emerald-50 text-emerald-600' :
                      student.status === 'At Risk' ? 'bg-destructive/10 text-destructive' :
                      'bg-amber-50 text-amber-600'
                    } font-bold rounded-full border-none px-3`}>{student.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500 font-medium">Admission</span>
                    <span className="font-bold text-slate-900">{student.admissionDate ? new Date(student.admissionDate).getFullYear() : 'N/A'}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] bg-white p-10 space-y-8">
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Contact Registry</p>
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Personal Email</p>
                  <p className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{student.email || 'Not registered'}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Primary Residence</p>
                  <p className="text-sm font-bold text-slate-900 leading-relaxed">{student.address}</p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50 space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Guardian Data</p>
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                  <User className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Parent Name</p>
                  <p className="text-sm font-bold text-slate-900">{student.parentName}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold text-slate-400 uppercase">Emergency Contact</p>
                  <p className="text-sm font-bold text-slate-900">{student.parentContact}</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white p-10">
              <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-headline font-bold text-slate-900">Academic Standing</h3>
                <TrendingUp className="h-7 w-7 text-primary" />
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="p-6 rounded-[2rem] bg-blue-50/50 border border-blue-100">
                    <p className="text-[10px] font-bold uppercase text-blue-600 mb-2">Aggregate GPA</p>
                    <p className="text-5xl font-headline font-bold text-slate-900">{student.gpa?.toFixed(2) || "0.00"}</p>
                  </div>
                  <Progress value={(student.gpa / 4) * 100} className="h-2 bg-slate-100" />
                </div>
                <div className="space-y-4">
                  <div className="p-6 rounded-[2rem] bg-emerald-50/50 border border-emerald-100">
                    <p className="text-[10px] font-bold uppercase text-emerald-600 mb-2">Attendance</p>
                    <p className="text-5xl font-headline font-bold text-slate-900">{student.attendanceRate}%</p>
                  </div>
                  <Progress value={student.attendanceRate} className="h-2 bg-slate-100" />
                </div>
              </div>
            </Card>

            <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-slate-900 text-white p-10 relative overflow-hidden group">
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-3">
                  <Badge className="bg-slate-700 text-white border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">Standard Report</Badge>
                  <ShieldCheck className="h-5 w-5 text-slate-500" />
                </div>
                <h3 className="text-2xl font-headline font-bold">Progress Summary</h3>
                <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
                  Generate a high-fidelity summary of academic milestones and attendance patterns based on current registry data.
                </p>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2 text-slate-400 text-xs italic">
                  <Info className="h-4 w-4" />
                  AI Predictive Analytics is currently disabled.
                </div>
              </div>
              <div className="absolute -bottom-20 -right-20 h-64 w-64 bg-primary/10 rounded-full blur-[100px] group-hover:scale-125 transition-transform duration-1000" />
            </Card>
          </div>

          <Tabs defaultValue="overview" className="space-y-8">
            <TabsList className="bg-white/50 backdrop-blur-md p-1.5 rounded-[2rem] border border-slate-200/50 h-16 shadow-xl shadow-slate-100/50">
              <TabsTrigger value="overview" className="rounded-full px-8 h-12 font-bold text-sm data-[state=active]:bg-primary data-[state=active]:text-white">Overview</TabsTrigger>
              <TabsTrigger value="grades" className="rounded-full px-8 h-12 font-bold text-sm data-[state=active]:bg-primary data-[state=active]:text-white">Scorecard</TabsTrigger>
              <TabsTrigger value="attendance" className="rounded-full px-8 h-12 font-bold text-sm data-[state=active]:bg-primary data-[state=active]:text-white">Attendance</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8 animate-in fade-in duration-500">
              <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
                <CardHeader className="p-10 bg-slate-50 border-b border-slate-100">
                  <CardTitle className="text-2xl font-headline font-bold flex items-center gap-3 text-slate-900">
                    <History className="h-7 w-7 text-slate-400" /> Academic Trajectory
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-10 space-y-10">
                  <div className="p-8 rounded-[2rem] bg-slate-50 border border-slate-100 text-slate-600 leading-relaxed text-lg">
                    {student.firstName} is currently maintaining an attendance rate of {student.attendanceRate}% and a GPA of {student.gpa?.toFixed(2)}. Based on the {marks?.length || 0} recorded assessments, the student is showing steady progress in all core subjects.
                  </div>
                  <div className="grid md:grid-cols-2 gap-10">
                    <div className="space-y-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600 flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" /> Performance Highlights
                      </p>
                      <ul className="space-y-4">
                        <li className="flex gap-4 text-sm font-bold text-slate-700">
                          <div className="h-2 w-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                          Consistently attends 90%+ of scheduled lectures.
                        </li>
                        <li className="flex gap-4 text-sm font-bold text-slate-700">
                          <div className="h-2 w-2 rounded-full bg-emerald-500 mt-2 shrink-0" />
                          Top scores maintained in technical subjects.
                        </li>
                      </ul>
                    </div>
                    <div className="space-y-6">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                        <Target className="h-4 w-4" /> Strategic Focus
                      </p>
                      <ul className="space-y-4">
                        <li className="flex gap-4 text-sm font-bold text-slate-700">
                          <div className="h-2 w-2 rounded-full bg-slate-400 mt-2 shrink-0" />
                          Review upcoming assignment deadlines.
                        </li>
                        <li className="flex gap-4 text-sm font-bold text-slate-700">
                          <div className="h-2 w-2 rounded-full bg-slate-400 mt-2 shrink-0" />
                          Monitor attendance for current academic term.
                        </li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="grades" className="animate-in fade-in duration-500">
              <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden">
                <CardContent className="p-0">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-10 py-6 text-left text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Assessment Term</th>
                        <th className="text-left text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Subject Entity</th>
                        <th className="text-left text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Obtained</th>
                        <th className="text-left text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Grade</th>
                        <th className="px-10 text-right text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {marks?.map((mark: any) => (
                        <tr key={mark.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-10 py-6">
                            <p className="font-bold text-slate-900">{mark.examTitle || 'Quarterly Test'}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                              {mark.timestamp?.toDate ? mark.timestamp.toDate().toLocaleDateString() : 'Recent'}
                            </p>
                          </td>
                          <td><span className="font-bold text-slate-700">{mark.subjectName}</span></td>
                          <td><span className="font-headline font-bold text-lg text-slate-900">{mark.score}</span><span className="text-xs text-slate-400 ml-1">/ 100</span></td>
                          <td>
                            <Badge className={`${mark.score >= 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'} font-headline font-bold h-10 w-10 flex items-center justify-center rounded-xl border-none`}>
                              {mark.grade}
                            </Badge>
                          </td>
                          <td className="px-10 text-right">
                            <Badge variant="outline" className="border-slate-200 text-slate-400 font-bold uppercase tracking-widest text-[8px]">Certified</Badge>
                          </td>
                        </tr>
                      ))}
                      {!marks?.length && (
                        <tr>
                          <td colSpan={5} className="py-20 text-center text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">No examination records recorded for this term</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
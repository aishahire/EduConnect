
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Search, 
  Filter, 
  Sparkles, 
  UserPlus,
  TrendingUp,
  MoreVertical,
  Pencil,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/hooks/use-toast";
import { useCollection, useUser, useFirestore } from "@/firebase";
import { collection, query, deleteDoc, doc, limit, orderBy } from "firebase/firestore";
import Link from "next/link";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const PAGE_SIZE = 10;

export default function StudentsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = React.useState("");
  const [classFilter, setClassFilter] = React.useState("all");
  const [currentPage, setCurrentPage] = React.useState(1);

  const studentsQuery = React.useMemo(() => {
    if (!db || !user?.schoolId) return null;
    return query(
      collection(db, "schools", user.schoolId, "students"),
      orderBy("createdAt", "desc"),
      limit(PAGE_SIZE * currentPage)
    );
  }, [db, user?.schoolId, currentPage]);

  const { data: students = [], loading: loadingStudents } = useCollection(studentsQuery);

  const avgGpa = React.useMemo(() => {
    if (!students || students.length === 0) return "N/A";
    const sum = students.reduce((acc: number, s: any) => acc + (s.gpa || 0), 0);
    return (sum / students.length).toFixed(2);
  }, [students]);

  const filteredStudents = React.useMemo(() => {
    return students.filter((s: any) => {
      const matchesSearch = (s.firstName + " " + s.lastName)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.rollNumber?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesClass = classFilter === "all" || s.class === classFilter;
      return matchesSearch && matchesClass;
    });
  }, [students, searchTerm, classFilter]);

  const handleDeleteStudent = (studentId: string) => {
    if (!db || !user?.schoolId) return;
    
    // Only admins or principals can delete
    if (!['SuperAdmin', 'SchoolAdmin', 'Principal'].includes(user.role)) {
      toast({ variant: "destructive", title: "Access Denied", description: "Only administrators can remove institutional records." });
      return;
    }

    const docRef = doc(db, "schools", user.schoolId, "students", studentId);
    deleteDoc(docRef).catch(async (e) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete',
      });
      errorEmitter.emit('permission-error', permissionError);
    });
    
    toast({
      title: "Student Deleted",
      description: "The student record has been removed successfully.",
    });
  };

  const isStaff = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Principal' || user?.role === 'Teacher';
  const canDelete = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Principal';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-headline font-bold tracking-tight">Academic Portfolio</h1>
          <p className="text-muted-foreground text-lg">Central student registry with predictive academic modeling.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 border-muted-foreground/20 px-6 rounded-xl font-bold">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          {isStaff && (
            <Button className="h-11 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 rounded-xl px-6 font-bold" asChild>
              <Link href="/dashboard/students/add">
                <UserPlus className="h-4 w-4 mr-2" />
                Enroll Student
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary border-none text-primary-foreground shadow-xl shadow-primary/10 rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Avg. Performance</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{avgGpa !== 'N/A' ? `${avgGpa} GPA` : 'N/A'}</div>
            <div className="mt-2 text-xs font-bold opacity-70 uppercase tracking-widest">
              Institutional Aggregate
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-secondary border-none text-secondary-foreground shadow-xl shadow-secondary/10 rounded-2xl">
          <CardHeader className="pb-2">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80">Total Enrolled</p>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{students.length}</div>
            <div className="mt-2 text-xs opacity-70 font-bold uppercase tracking-widest">Active Academic Profiles</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-card rounded-2xl">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">AI Intelligence</p>
            <Sparkles className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-foreground">{students.length > 0 ? "Active" : "Ready"}</div>
            <div className="mt-2 text-xs text-muted-foreground font-bold uppercase tracking-widest">
              {students.length > 0 ? "Growth models processing" : "Awaiting data entry"}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search name, ID, or roll number..." 
              className="pl-12 h-12 bg-muted/30 border-none rounded-xl font-medium" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Tabs defaultValue="all" className="w-fit" onValueChange={setClassFilter}>
            <TabsList className="bg-muted/50 p-1 rounded-xl h-12">
              <TabsTrigger value="all" className="rounded-lg px-6 h-10 font-bold">All Levels</TabsTrigger>
              <TabsTrigger value="Grade 10" className="rounded-lg px-6 h-10 font-bold">Grade 10</TabsTrigger>
              <TabsTrigger value="Grade 11" className="rounded-lg px-6 h-10 font-bold">Grade 11</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <Card className="border-none shadow-2xl bg-card overflow-hidden rounded-2xl">
          <CardContent className="p-0">
            {loadingStudents && currentPage === 1 ? (
              <div className="py-24 text-center">
                <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Consulting Records...</p>
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="py-24 text-center">
                <p className="text-muted-foreground font-medium">No student records match your query.</p>
                {isStaff && (
                  <Button variant="link" className="mt-2 font-bold" asChild>
                    <Link href="/dashboard/students/add">Enroll a new student profile</Link>
                  </Button>
                )}
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="py-5 font-bold text-[11px] uppercase tracking-widest text-muted-foreground px-8">Student Entity</TableHead>
                      <TableHead className="font-bold text-[11px] uppercase tracking-widest text-muted-foreground">ID/Roll</TableHead>
                      <TableHead className="font-bold text-[11px] uppercase tracking-widest text-muted-foreground">Level</TableHead>
                      <TableHead className="font-bold text-[11px] uppercase tracking-widest text-muted-foreground">GPA</TableHead>
                      <TableHead className="font-bold text-[11px] uppercase tracking-widest text-muted-foreground">Status</TableHead>
                      <TableHead className="text-right font-bold text-[11px] uppercase tracking-widest text-muted-foreground px-8">Workflow</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student: any) => (
                      <TableRow key={student.id} className="group hover:bg-muted/10 border-b border-muted/50 transition-all">
                        <TableCell className="py-5 px-8">
                          <Link href={`/dashboard/students/${student.id}`} className="flex items-center gap-4 hover:opacity-80">
                            <Avatar className="h-10 w-10 border-2 border-background shadow-md">
                              <AvatarImage src={student.profilePhoto} />
                              <AvatarFallback className="font-bold text-xs">{student.firstName?.[0]}{student.lastName?.[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold tracking-tight">{student.firstName} {student.lastName}</p>
                              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">{student.section ? `Section ${student.section}` : 'N/A'}</p>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="font-bold text-xs text-muted-foreground">{student.rollNumber}</TableCell>
                        <TableCell className="font-bold text-xs text-muted-foreground">{student.class}</TableCell>
                        <TableCell>
                          <span className="font-bold text-sm">{student.gpa?.toFixed(2) || "0.00"}</span>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="secondary"
                            className={`px-3 py-0.5 text-[9px] font-bold uppercase tracking-widest rounded-full ${
                              student.status === "Excellent" ? "bg-primary/10 text-primary border-primary/20" : 
                              student.status === "At Risk" ? "bg-destructive/10 text-destructive border-destructive/20" : 
                              "bg-secondary/10 text-secondary border-secondary/20"
                            }`}
                          >
                            {student.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right px-8">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-primary/10 text-primary" asChild>
                              <Link href={`/dashboard/students/${student.id}`}>
                                <Eye className="h-4 w-4" />
                              </Link>
                            </Button>
                            
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="rounded-xl p-2 border-muted/20">
                                {isStaff && (
                                  <DropdownMenuItem asChild className="rounded-lg">
                                    <Link href={`/dashboard/students/${student.id}/edit`}>
                                      <Pencil className="h-4 w-4 mr-2" /> Edit Records
                                    </Link>
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem 
                                  className="text-destructive focus:text-destructive rounded-lg"
                                  onClick={() => handleDeleteStudent(student.id)}
                                  disabled={!canDelete}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" /> Delete Entity
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="p-6 border-t flex items-center justify-between">
                  <p className="text-xs text-muted-foreground font-medium">Showing {filteredStudents.length} profiles</p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="rounded-lg h-9 font-bold"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="rounded-lg h-9 font-bold"
                      onClick={() => setCurrentPage(prev => prev + 1)}
                      disabled={students.length < PAGE_SIZE * currentPage}
                    >
                      Next <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

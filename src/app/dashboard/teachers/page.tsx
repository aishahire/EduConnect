
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  UserPlus, 
  Filter, 
  Mail, 
  Phone, 
  GraduationCap, 
  MoreVertical,
  CheckCircle2,
  Trash2,
  Pencil,
  Eye,
  Loader2
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, deleteDoc, doc } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";

export default function FacultyRegistry() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = React.useState("");

  const q = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(collection(db, "schools", user.schoolId, "teachers"), orderBy("joinedAt", "desc"), limit(100));
  }, [db, user?.schoolId]);

  const { data: teachers, loading } = useCollection(q);

  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Principal';

  const handleDelete = async (id: string) => {
    if (!db || !user?.schoolId) return;
    try {
      await deleteDoc(doc(db, "schools", user.schoolId, "teachers", id));
      toast({ title: "Faculty Record Removed" });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Denied" });
    }
  };

  const filtered = teachers?.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold text-slate-900">Faculty Management</h1>
          <p className="text-muted-foreground text-lg">Centralized registry for professional staff and departments.</p>
        </div>
        {isAdmin && (
          <Button className="h-12 bg-primary rounded-2xl font-bold shadow-lg shadow-primary/30 px-8">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Staff Member
          </Button>
        )}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <Input 
            placeholder="Search faculty by name, department, or ID..." 
            className="pl-12 h-14 bg-white border-none shadow-sm rounded-2xl font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="h-14 rounded-2xl border-slate-200 font-bold px-8">
          <Filter className="h-4 w-4 mr-2" /> Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-64 animate-pulse bg-muted/50 border-none rounded-[3rem]" />
          ))
        ) : filtered?.length === 0 ? (
          <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
            <GraduationCap className="h-20 w-20 text-slate-100 mx-auto mb-6" />
            <h3 className="text-2xl font-headline font-bold text-slate-300">The teacher's lounge is empty...</h3>
          </div>
        ) : (
          filtered?.map((teacher: any) => (
            <Card key={teacher.id} className="border-none shadow-xl bg-white rounded-[3rem] overflow-hidden group hover:scale-[1.02] transition-all duration-500">
              <CardHeader className="p-10 pb-4 flex flex-row items-start justify-between">
                <div className="flex items-center gap-6">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-2xl">
                    <AvatarImage src={teacher.photoURL} />
                    <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">{teacher.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-xl font-headline font-bold group-hover:text-primary transition-colors">{teacher.name}</CardTitle>
                    <Badge variant="outline" className="mt-2 border-primary/20 text-primary bg-primary/5 font-bold text-[9px] uppercase tracking-widest px-3 py-0.5">
                      {teacher.department || "Faculty"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-4 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-slate-500">
                    <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center">
                      <Mail className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold truncate max-w-[200px]">{teacher.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <div className="h-8 w-8 rounded-xl bg-slate-50 flex items-center justify-center">
                      <Phone className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold">{teacher.phone || "+1 XXX XXX XXXX"}</span>
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                  <Badge className="bg-emerald-50 text-emerald-600 border-none font-bold text-[9px] uppercase px-3 py-1">
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Active Duty
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl group-hover:bg-slate-50">
                      <Eye className="h-5 w-5 text-slate-400" />
                    </Button>
                    {isAdmin && (
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl text-destructive group-hover:bg-destructive/5" onClick={() => handleDelete(teacher.id)}>
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    )}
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

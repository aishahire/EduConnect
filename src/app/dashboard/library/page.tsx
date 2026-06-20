
"use client";

import * as React from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Library, 
  Search, 
  BookOpen, 
  FileText, 
  Download, 
  Plus, 
  Filter,
  Star,
  GraduationCap,
  History,
  TrendingUp,
  Bookmark
} from "lucide-react";
import { useCollection, useUser, useFirestore } from "@/firebase";
import { collection, query, orderBy, limit } from "firebase/firestore";

export default function DigitalLibraryPage() {
  const { user } = useUser();
  const db = useFirestore();
  const [searchTerm, setSearchTerm] = React.useState("");

  const libraryQuery = React.useMemo(() => 
    db && user?.schoolId ? query(collection(db, "schools", user.schoolId, "library"), limit(20)) : null,
  [db, user?.schoolId]);

  const { data: items, loading } = useCollection(libraryQuery);

  const isAdmin = user?.role === 'SuperAdmin' || user?.role === 'SchoolAdmin' || user?.role === 'Teacher';

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-headline font-bold tracking-tighter text-slate-900">Knowledge <span className="text-primary italic">Repository</span></h1>
          <p className="text-slate-500 text-xl font-medium">Access high-fidelity digital resources, curriculum guides, and research materials.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-12 px-6 rounded-2xl border-slate-200 font-bold hover:shadow-lg transition-all">
            <Filter className="h-4 w-4 mr-2" /> Filters
          </Button>
          {isAdmin && (
            <Button className="h-12 px-8 rounded-2xl bg-primary shadow-2xl shadow-primary/30 font-bold">
              <Plus className="h-4 w-4 mr-2" /> Upload Resource
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search global repository..." 
              className="pl-14 h-16 bg-white border-none shadow-2xl shadow-slate-200/50 rounded-[2rem] font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white p-10 space-y-10">
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Resource Categories</p>
              <div className="space-y-2">
                {["Core Curriculum", "Reference Books", "Research Papers", "Exam Archives", "Faculty Notes", "Audio-Visual"].map((cat) => (
                  <Button key={cat} variant="ghost" className="w-full justify-between h-12 rounded-2xl text-slate-600 font-bold hover:bg-slate-50 hover:text-primary group">
                    <span className="text-sm">{cat}</span>
                    <Badge variant="outline" className="bg-slate-50 border-none text-slate-400 text-[9px] h-6 w-6 flex items-center justify-center rounded-lg group-hover:bg-primary group-hover:text-white">12</Badge>
                  </Button>
                ))}
              </div>
            </div>

            <div className="pt-8 border-t border-slate-50 space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Library Stats</p>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-600">Total Items</span>
                  </div>
                  <span className="text-xl font-headline font-bold">1,420</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <History className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-600">Recent Growth</span>
                  </div>
                  <span className="text-xl font-headline font-bold">+42</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-10">
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 rounded-[3rem] bg-white animate-pulse" />
              ))
            ) : items?.length === 0 ? (
              <div className="col-span-full py-40 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
                <Library className="h-20 w-20 text-slate-100 mx-auto mb-6" />
                <h3 className="text-2xl font-headline font-bold text-slate-300">The library shelves are waiting...</h3>
              </div>
            ) : (
              items?.map((item: any) => (
                <Card key={item.id} className="border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                  <div className="h-40 bg-slate-100 relative group-hover:bg-slate-200 transition-colors">
                    <div className="absolute inset-0 flex items-center justify-center">
                      {item.type === 'PDF' ? <FileText className="h-16 w-16 text-slate-300 group-hover:text-primary/30 transition-colors" /> : <BookOpen className="h-16 w-16 text-slate-300" />}
                    </div>
                    <div className="absolute top-6 right-6">
                      <Badge className="bg-white/80 backdrop-blur-md text-slate-900 border-none font-bold uppercase tracking-widest text-[9px] px-3 py-1 shadow-sm">
                        {item.type}
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-8 space-y-6">
                    <div className="space-y-2">
                      <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">{item.category || "CURRICULUM"}</p>
                      <h3 className="text-xl font-headline font-bold text-slate-900 line-clamp-1">{item.title}</h3>
                      <p className="text-sm text-slate-400 font-medium italic">By {item.author || "Department Faculty"}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-bold text-slate-500">4.8</span>
                      </div>
                      <Button size="sm" className="h-10 px-5 rounded-xl bg-slate-900 text-white font-bold hover:bg-primary transition-all">
                        <Download className="h-4 w-4 mr-2" /> Download
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

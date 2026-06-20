
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  CalendarDays, 
  Clock, 
  MapPin, 
  User, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Sparkles,
  Download,
  AlertCircle
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, limit, orderBy } from "firebase/firestore";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TimetablePage() {
  const { user } = useUser();
  const db = useFirestore();
  const [selectedDay, setSelectedDay] = React.useState(DAYS[new Date().getDay() - 1] || DAYS[0]);

  const scheduleQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    return query(
      collection(db, "schools", user.schoolId, "timetable"), 
      where("day", "==", selectedDay),
      limit(50)
    );
  }, [db, user?.schoolId, selectedDay]);

  const { data: schedule, loading } = useCollection(scheduleQ);

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold">Academic Timetable</h1>
          <p className="text-muted-foreground text-lg">Weekly institutional schedule and lecture logistics.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 rounded-xl border-slate-200 font-bold">
            <Filter className="h-4 w-4 mr-2" /> Parameters
          </Button>
          <Button className="h-11 bg-primary rounded-xl font-bold shadow-lg shadow-primary/20">
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
        {DAYS.map((day) => (
          <Button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`h-14 px-10 rounded-2xl font-bold transition-all ${
              selectedDay === day 
                ? 'bg-primary text-white shadow-xl shadow-primary/20 scale-105' 
                : 'bg-white text-slate-500 hover:bg-slate-50 border-none'
            }`}
          >
            {day}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        <div className="xl:col-span-3 space-y-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="h-32 animate-pulse bg-muted/50 border-none rounded-[2rem]" />
            ))
          ) : !schedule || schedule.length === 0 ? (
            <div className="py-32 text-center bg-white rounded-[3rem] border-4 border-dashed border-slate-100">
              <CalendarDays className="h-20 w-20 text-slate-100 mx-auto mb-6" />
              <h3 className="text-2xl font-headline font-bold text-slate-300">No sessions scheduled for {selectedDay}</h3>
              <p className="text-slate-400 mt-2">Manage the institutional timetable from the Administrative portal.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {schedule.map((session: any, i: number) => (
                <Card key={i} className="border-none shadow-xl rounded-[2.5rem] bg-white group hover:scale-[1.01] transition-all overflow-hidden">
                  <div className="flex flex-col md:flex-row md:items-center p-8 gap-8">
                    <div className="flex flex-col items-center justify-center h-24 w-24 rounded-3xl bg-slate-50 text-slate-900 border-none group-hover:bg-primary group-hover:text-white transition-colors">
                      <Clock className="h-5 w-5 mb-1 opacity-40" />
                      <p className="text-xs font-black uppercase">{session.startTime}</p>
                    </div>
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className={`h-2 w-2 rounded-full bg-primary`} />
                        <h3 className="text-2xl font-headline font-bold text-slate-900">{session.subjectName}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-2 text-slate-400">
                          <MapPin className="h-4 w-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">{session.room || "TBA"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400">
                          <User className="h-4 w-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">{session.teacherName || "Faculty Advisor"}</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="h-5 w-5 text-primary" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="xl:col-span-1 space-y-8">
          <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white p-10 relative overflow-hidden group">
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-white border-none font-bold text-[9px] uppercase tracking-widest px-3 py-1">AI Logistics</Badge>
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              </div>
              <h3 className="text-2xl font-headline font-bold">Optimization Summary</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Gemini will suggest staggered starts and room optimizations once your institutional schedule is populated.
              </p>
              <Button className="w-full h-12 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl font-bold text-xs" disabled>Recalculate Efficiency</Button>
            </div>
            <div className="absolute -bottom-20 -right-20 h-64 w-64 bg-primary/10 rounded-full blur-[100px]" />
          </Card>

          <Card className="border-none shadow-xl rounded-[3rem] bg-white p-10 border-l-4 border-emerald-500">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-headline font-bold text-slate-900">Next Session</h3>
            </div>
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Commencing In</p>
                <p className="text-2xl font-headline font-bold text-slate-900 mt-1">-- Minutes</p>
              </div>
              <p className="text-sm font-bold text-slate-500 italic">"No upcoming sessions detected in the immediate queue."</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

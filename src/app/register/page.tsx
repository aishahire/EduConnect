
"use client";

import * as React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  GraduationCap, 
  ShieldCheck, 
  Users, 
  UserCircle, 
  School,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";

const roles = [
  {
    title: "Principal",
    description: "Launch a new institutional workspace and manage global school operations.",
    icon: School,
    href: "/register/principal",
    color: "bg-blue-500",
  },
  {
    title: "School Admin",
    description: "Manage department-level data, staff, and institutional settings.",
    icon: ShieldCheck,
    href: "/register/admin",
    color: "bg-indigo-500",
  },
  {
    title: "Teacher",
    description: "Manage your assigned classes, grade students, and generate AI homework.",
    icon: Users,
    href: "/register/teacher",
    color: "bg-emerald-500",
  },
  {
    title: "Parent",
    description: "Monitor your child's progress, view attendance, and communicate with faculty.",
    icon: UserCircle,
    href: "/register/parent",
    color: "bg-amber-500",
  },
  {
    title: "Student",
    description: "Access your learning launchpad, view scores, and complete assignments.",
    icon: GraduationCap,
    href: "/register/student",
    color: "bg-rose-500",
  },
];

export default function RegisterLandingPage() {
  return (
    <div className="min-h-screen bg-slate-50/50 p-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-6xl relative z-10 space-y-12">
        <div className="flex flex-col items-center text-center space-y-4">
          <Link href="/" className="flex items-center gap-2 group mb-4">
            <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-8 w-8" />
            </div>
            <span className="font-headline font-bold text-4xl tracking-tight">
              EduConnect <span className="text-primary italic">AI</span>
            </span>
          </Link>
          <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight text-slate-900">Choose Your Portal Access</h1>
          <p className="text-muted-foreground text-xl max-w-2xl">
            Select the role that defines your institutional status to begin the specialized onboarding process.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {roles.map((role) => (
            <Link key={role.title} href={role.href} className="group">
              <Card className="h-full border-none shadow-xl hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] overflow-hidden bg-white/80 backdrop-blur-xl group-hover:-translate-y-2">
                <CardHeader className="p-8 pb-0">
                  <div className={`${role.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg group-hover:scale-110 transition-transform`}>
                    <role.icon className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl font-headline font-bold">{role.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-4 space-y-6">
                  <CardDescription className="text-slate-500 font-medium leading-relaxed">
                    {role.description}
                  </CardDescription>
                  <div className="pt-4 flex items-center text-primary font-bold text-sm">
                    Register Now <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="flex justify-center pt-8">
          <Button variant="ghost" asChild className="text-muted-foreground font-bold hover:text-primary">
            <Link href="/login">
              Already have an account? Sign in here
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

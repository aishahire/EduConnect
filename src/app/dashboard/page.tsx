
"use client";

import * as React from "react";
import { useUser } from "@/firebase";
import { PrincipalDashboard } from "./principal/dashboard-view";
import { TeacherDashboard } from "./teacher/dashboard-view";
import { ParentDashboard } from "./parent/dashboard-view";
import { StudentDashboard } from "./student/dashboard-view";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <div className="h-[60vh] w-full flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      </div>
    );
  }

  if (!user) return null;

  // Render role-specific dashboard
  switch (user.role) {
    case 'Principal':
    case 'SchoolAdmin':
    case 'SuperAdmin':
      return <PrincipalDashboard />;
    case 'Teacher':
      return <TeacherDashboard />;
    case 'Parent':
      return <ParentDashboard />;
    case 'Student':
      return <StudentDashboard />;
    default:
      return <PrincipalDashboard />;
  }
}


"use client";

import { StudentForm } from "../student-form";
import { GraduationCap } from "lucide-react";

export default function AddStudentPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-primary/10 text-primary">
          <GraduationCap className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-headline font-bold">Enroll New Student</h1>
          <p className="text-muted-foreground">Add a new student profile to the school records.</p>
        </div>
      </div>
      
      <StudentForm />
    </div>
  );
}

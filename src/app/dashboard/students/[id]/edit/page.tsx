
"use client";

import { StudentForm } from "../../student-form";
import { useDoc, useUser, useFirestore } from "@/firebase";
import { doc } from "firebase/firestore";
import { Pencil } from "lucide-react";
import * as React from "react";
import { useParams } from "next/navigation";

export default function EditStudentPage() {
  const { id } = useParams();
  const { user } = useUser();
  const db = useFirestore();

  const studentDocRef = React.useMemo(() => {
    if (!db || !user?.schoolId || !id) return null;
    return doc(db, "schools", user.schoolId, "students", id as string);
  }, [db, user?.schoolId, id]);

  const { data: student, loading } = useDoc(studentDocRef);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-2xl bg-secondary/10 text-secondary">
          <Pencil className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-headline font-bold">Edit Student Profile</h1>
          <p className="text-muted-foreground">Modify academic records or basic information for {student?.name || "student"}.</p>
        </div>
      </div>
      
      {loading ? (
        <div className="py-20 text-center text-muted-foreground">Loading student data...</div>
      ) : student ? (
        <StudentForm initialData={student} studentId={id as string} />
      ) : (
        <div className="py-20 text-center text-destructive">Student record not found.</div>
      )}
    </div>
  );
}

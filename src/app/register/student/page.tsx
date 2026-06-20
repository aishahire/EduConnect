
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useAuth, useFirestore } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Sparkles, Loader2, ArrowLeft, BookOpen } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CLASSES = [
  "1st Standard", "2nd Standard", "3rd Standard", "4th Standard", "5th Standard",
  "6th Standard", "7th Standard", "8th Standard", "9th Standard", "10th Standard",
  "11th Standard", "12th Standard"
];

export default function StudentRegistration() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const [loading, setLoading] = React.useState(false);
  const [selectedClass, setSelectedClass] = React.useState("10th Standard");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;
    const schoolId = formData.get("schoolId") as string;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 1. Create user profile first
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email,
        name,
        role: "Student",
        schoolId,
        class: selectedClass,
        createdAt: serverTimestamp()
      });

      // 2. Create student record in school context
      const studentData = {
        id: user.uid,
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' '),
        name,
        email,
        schoolId,
        admissionNumber: formData.get("admissionNumber"),
        rollNumber: formData.get("rollNumber"),
        class: selectedClass,
        section: formData.get("section"),
        dateOfBirth: formData.get("dob"),
        status: "Good",
        gpa: 0,
        attendanceRate: 100,
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, "schools", schoolId, "students", user.uid), studentData);

      toast({ title: "Portal Established", description: "Successfully enrolled in the student network." });
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      let errorMessage = "Registration failed. Please try again.";
      
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already registered. Please sign in instead.";
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = "The email address is invalid.";
      } else if (err.code === 'auth/weak-password') {
        errorMessage = "The password is too weak. Please use at least 6 characters.";
      } else {
        errorMessage = err.message || "An unexpected error occurred.";
      }

      toast({ variant: "destructive", title: "Enrollment Failed", description: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-rose-500 p-10 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <GraduationCap className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Student Launchpad Setup</CardTitle>
          <CardDescription className="text-white/70 text-lg">Initialize your academic identity.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-10 grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-rose-600 flex items-center gap-2">
                <BookOpen className="h-3 w-3" /> Identity Registry
              </p>
              <div className="space-y-2">
                <Label>Legal Full Name</Label>
                <Input name="name" placeholder="Alex Johnson" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Academic Email</Label>
                <Input name="email" type="email" placeholder="alex@institution.edu" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Portal Password</Label>
                <Input name="password" type="password" required minLength={6} className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input name="dob" type="date" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-rose-600 flex items-center gap-2">
                <Sparkles className="h-3 w-3" /> Enrollment Details
              </p>
              <div className="space-y-2">
                <Label>Institution ID</Label>
                <Input name="schoolId" placeholder="SCH-XXXXXX" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Admission No.</Label>
                  <Input name="admissionNumber" placeholder="ADM-001" required className="h-11 bg-muted/30 border-none rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label>Roll Number</Label>
                  <Input name="rollNumber" placeholder="12" required className="h-11 bg-muted/30 border-none rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Current Grade</Label>
                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger className="h-11 bg-muted/30 border-none rounded-xl">
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {CLASSES.map((cls) => (
                        <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Section</Label>
                  <Input name="section" placeholder="A" required className="h-11 bg-muted/30 border-none rounded-xl" />
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-10 pt-0 flex flex-col gap-4">
            <Button type="submit" className="w-full h-14 bg-rose-500 hover:bg-rose-600 text-lg font-bold rounded-2xl shadow-xl shadow-rose-500/20" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
              Initialize Student Portal
            </Button>
            <Button variant="ghost" asChild className="w-full font-bold text-muted-foreground hover:text-rose-600">
              <Link href="/login">Already have an account? Sign in</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

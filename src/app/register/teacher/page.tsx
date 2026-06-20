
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
import { Users, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function TeacherRegistration() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const [loading, setLoading] = React.useState(false);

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
        role: "Teacher",
        schoolId,
        createdAt: serverTimestamp()
      });

      // 2. Create teacher record in school context
      await setDoc(doc(db, "schools", schoolId, "teachers", user.uid), {
        uid: user.uid,
        name,
        email,
        schoolId,
        joinedAt: serverTimestamp(),
        status: "Active"
      });

      toast({ title: "Welcome, Educator", description: "Successfully joined your institutional faculty." });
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

      toast({ variant: "destructive", title: "Onboarding Failed", description: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-lg border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-emerald-600 p-10 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <Users className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Faculty Onboarding</CardTitle>
          <CardDescription className="text-white/70 text-lg">Join your school's academic department.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-10 space-y-6">
            <div className="space-y-2">
              <Label>Institution ID</Label>
              <Input name="schoolId" placeholder="SCH-XXXXXX" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input name="name" placeholder="Professor Jane Smith" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Professional Email</Label>
              <Input name="email" type="email" placeholder="jane.smith@school.edu" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Portal Password</Label>
              <Input name="password" type="password" required minLength={6} className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
          </CardContent>
          <CardFooter className="p-10 pt-0 flex flex-col gap-4">
            <Button type="submit" className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-lg font-bold rounded-2xl shadow-xl shadow-emerald-600/20" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
              Access Faculty Terminal
            </Button>
            <Button variant="ghost" asChild className="w-full font-bold text-muted-foreground hover:text-emerald-600">
              <Link href="/login">Already have an account? Sign in</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

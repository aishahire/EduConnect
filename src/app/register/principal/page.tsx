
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
import { Sparkles, Loader2, ArrowLeft, School } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

export default function PrincipalRegistration() {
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
    const schoolName = formData.get("schoolName") as string;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const schoolId = `SCH-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      const profileData = {
        uid: user.uid,
        email,
        name,
        role: "Principal",
        schoolId,
        createdAt: serverTimestamp()
      };

      const schoolData = {
        name: schoolName,
        createdAt: serverTimestamp(),
        subscriptionPlan: "Enterprise",
        status: "Active",
        principalId: user.uid
      };

      const userRef = doc(db, "users", user.uid);
      const schoolRef = doc(db, "schools", schoolId);

      // Non-blocking writes
      setDoc(userRef, profileData).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: userRef.path, operation: 'create', requestResourceData: profileData }));
      });

      setDoc(schoolRef, schoolData).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: schoolRef.path, operation: 'create', requestResourceData: schoolData }));
      });

      setLoading(false);
      toast({ title: "Institution Registered", description: `Workspace established for ${schoolName}.` });
      router.push("/dashboard");
    } catch (err: any) {
      console.error(err);
      setLoading(false);
      toast({ variant: "destructive", title: "Registration Failed", description: err.message || "An unexpected error occurred." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg space-y-6">
        <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
          <CardHeader className="bg-primary p-10 text-white">
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
                <School className="h-6 w-6" />
              </div>
            </div>
            <CardTitle className="text-3xl font-headline font-bold">Principal Registration</CardTitle>
            <CardDescription className="text-white/70 text-lg">Launch a new institutional workspace.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="p-10 space-y-6">
              <div className="space-y-2">
                <Label>Institutional Name</Label>
                <Input name="schoolName" placeholder="e.g. St. Andrews Academy" required className="h-12 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Principal Full Name</Label>
                <Input name="name" placeholder="Dr. John Doe" required className="h-12 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Work Email</Label>
                <Input name="email" type="email" placeholder="principal@institution.edu" required className="h-12 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Portal Password</Label>
                <Input name="password" type="password" required minLength={6} className="h-12 bg-muted/30 border-none rounded-xl" />
              </div>
            </CardContent>
            <CardFooter className="p-10 pt-0 flex flex-col gap-4">
              <Button type="submit" className="w-full h-14 bg-primary text-lg font-bold rounded-2xl shadow-xl shadow-primary/20" disabled={loading}>
                {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
                Initialize Workspace
              </Button>
              <Button variant="ghost" asChild className="w-full font-bold text-muted-foreground hover:text-primary">
                <Link href="/login">Already have an account? Sign in</Link>
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}

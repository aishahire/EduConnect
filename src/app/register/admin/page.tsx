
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
import { ShieldCheck, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

export default function AdminRegistration() {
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

      const profileData = {
        uid: user.uid,
        email,
        name,
        role: "SchoolAdmin",
        schoolId,
        createdAt: serverTimestamp()
      };

      const userRef = doc(db, "users", user.uid);
      setDoc(userRef, profileData)
        .then(() => {
          setLoading(false);
          toast({ title: "Admin Portal Established", description: "Successfully configured administrative privileges." });
          router.push("/dashboard");
        })
        .catch(async (e) => {
          setLoading(false);
          const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'create',
            requestResourceData: profileData,
          });
          errorEmitter.emit('permission-error', permissionError);
        });

    } catch (err: any) {
      console.error(err);
      setLoading(false);
      let errorMessage = "Registration failed. Please try again.";
      if (err.code === 'auth/email-already-in-use') errorMessage = "Email already registered.";
      toast({ variant: "destructive", title: "Access Setup Failed", description: errorMessage });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-lg border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-indigo-600 p-10 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Admin Privileges</CardTitle>
          <CardDescription className="text-white/70 text-lg">Manage institutional data and departments.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-10 space-y-6">
            <div className="space-y-2">
              <Label>Institution ID</Label>
              <Input name="schoolId" placeholder="SCH-XXXXXX" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Admin Full Name</Label>
              <Input name="name" placeholder="Alex Rivers" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Administrative Email</Label>
              <Input name="email" type="email" placeholder="admin@institution.edu" required className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>Secure Password</Label>
              <Input name="password" type="password" required minLength={6} className="h-12 bg-muted/30 border-none rounded-xl" />
            </div>
          </CardContent>
          <CardFooter className="p-10 pt-0 flex flex-col gap-4">
            <Button type="submit" className="w-full h-14 bg-indigo-600 hover:bg-indigo-700 text-lg font-bold rounded-2xl shadow-xl shadow-indigo-600/20" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
              Activate Admin Portal
            </Button>
            <Button variant="ghost" asChild className="w-full font-bold text-muted-foreground hover:text-indigo-600">
              <Link href="/login">Already have an account? Sign in</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

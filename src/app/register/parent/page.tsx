
"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp, collection, query, where, getDocs } from "firebase/firestore";
import { useAuth, useFirestore } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { UserCircle, Sparkles, Loader2, ArrowLeft, Heart } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

export default function ParentRegistration() {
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
    const childRoll = formData.get("childRoll") as string;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 1. Check for child record first
      const studentsRef = collection(db, "schools", schoolId, "students");
      const q = query(studentsRef, where("rollNumber", "==", childRoll));
      const querySnapshot = await getDocs(q);
      const linkedStudentId = !querySnapshot.empty ? querySnapshot.docs[0].id : null;

      const profileData = {
        uid: user.uid,
        email,
        name,
        role: "Parent",
        schoolId,
        linkedStudentId,
        createdAt: serverTimestamp()
      };

      const userRef = doc(db, "users", user.uid);
      const parentRecordRef = doc(db, "schools", schoolId, "parents", user.uid);
      
      const parentRecordData = {
        ...profileData,
        mobile: formData.get("mobile"),
        relationship: formData.get("relationship"),
        childRoll,
      };

      // Fire and forget mutations as per non-blocking pattern
      setDoc(userRef, profileData).catch(async (e) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({ path: userRef.path, operation: 'create', requestResourceData: profileData }));
      });

      setDoc(parentRecordRef, parentRecordData).catch(async (e) => {
         errorEmitter.emit('permission-error', new FirestorePermissionError({ path: parentRecordRef.path, operation: 'create', requestResourceData: parentRecordData }));
      });

      setLoading(false);
      toast({ title: "Guardian Portal Active", description: linkedStudentId ? "Successfully linked to child record." : "Account created. Please contact admin to link child profile." });
      router.push("/dashboard");

    } catch (err: any) {
      console.error(err);
      setLoading(false);
      toast({ variant: "destructive", title: "Linking Failed", description: err.message || "An unexpected error occurred." });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-amber-500 p-10 text-white">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => router.back()}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <UserCircle className="h-6 w-6" />
            </div>
          </div>
          <CardTitle className="text-3xl font-headline font-bold">Guardian Registration</CardTitle>
          <CardDescription className="text-white/70 text-lg">Access your child's academic dashboard.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="p-10 grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 flex items-center gap-2">
                <Heart className="h-3 w-3" /> Personal Information
              </p>
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input name="name" placeholder="Guardian Name" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Work/Personal Email</Label>
                <Input name="email" type="email" placeholder="parent@home.com" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Portal Password</Label>
                <Input name="password" type="password" required minLength={6} className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Relationship</Label>
                <select name="relationship" className="w-full h-11 bg-muted/30 border-none rounded-xl px-3 text-sm font-medium">
                  <option>Mother</option>
                  <option>Father</option>
                  <option>Legal Guardian</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 flex items-center gap-2">
                <Sparkles className="h-3 w-3" /> Child Linking
              </p>
              <div className="space-y-2">
                <Label>Institution ID</Label>
                <Input name="schoolId" placeholder="SCH-XXXXXX" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Child Roll No.</Label>
                <Input name="childRoll" placeholder="101" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label>Mobile Number</Label>
                <Input name="mobile" placeholder="+1 234 567 890" required className="h-11 bg-muted/30 border-none rounded-xl" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-10 pt-0 flex flex-col gap-4">
            <Button type="submit" className="w-full h-14 bg-amber-500 hover:bg-amber-600 text-lg font-bold rounded-2xl shadow-xl shadow-amber-500/20" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
              Access Guardian Portal
            </Button>
            <Button variant="ghost" asChild className="w-full font-bold text-muted-foreground hover:text-amber-600">
              <Link href="/login">Already have an account? Sign in</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}


"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { useAuth } from "@/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Loader2, ArrowLeft, GraduationCap, KeyRound } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [isResetMode, setIsResetMode] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: "Welcome back!", description: "Accessing your institutional portal." });
      router.push("/dashboard");
    } catch (error: any) {
      console.error(error);
      toast({ 
        variant: "destructive", 
        title: "Authentication Failed", 
        description: "Invalid credentials. Please check your email and password." 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!resetEmail) {
      toast({ variant: "destructive", title: "Email Required" });
      return;
    }
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail);
      toast({ title: "Reset Email Sent", description: "Please check your inbox for instructions." });
      setIsResetMode(false);
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to send reset link." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/50 p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-secondary/5 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative z-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col items-center text-center space-y-2">
          <Link href="/" className="flex items-center gap-2 group mb-4">
            <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-xl shadow-primary/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-7 w-7" />
            </div>
            <span className="font-headline font-bold text-3xl tracking-tight">
              EduConnect <span className="text-primary italic">AI</span>
            </span>
          </Link>
          <h1 className="text-2xl font-headline font-bold">{isResetMode ? "Account Recovery" : "Portal Access"}</h1>
          <p className="text-muted-foreground">{isResetMode ? "Securely regain access to your workspace." : "Enter your credentials to manage your academic ecosystem."}</p>
        </div>

        <Card className="border-none shadow-2xl rounded-3xl overflow-hidden bg-card/80 backdrop-blur-xl">
          {isResetMode ? (
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <Label>Work Email</Label>
                <Input 
                  placeholder="name@institution.edu" 
                  value={resetEmail} 
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="h-12 bg-muted/30 border-none rounded-xl"
                />
              </div>
              <Button 
                onClick={handleResetPassword} 
                className="w-full h-12 bg-primary font-bold rounded-xl"
                disabled={loading}
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <KeyRound className="h-4 w-4 mr-2" />}
                Send Recovery Link
              </Button>
              <Button variant="ghost" onClick={() => setIsResetMode(false)} className="w-full font-bold">Back to Login</Button>
            </div>
          ) : (
            <>
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Welcome Back</CardTitle>
                <CardDescription>Enter your school email to sign in.</CardDescription>
              </CardHeader>
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Work Email</Label>
                    <Input 
                      id="email" 
                      name="email" 
                      type="email" 
                      placeholder="name@institution.edu" 
                      required 
                      className="h-12 bg-muted/30 border-none rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      <Button variant="link" className="px-0 font-bold text-xs h-auto" type="button" onClick={() => setIsResetMode(true)}>
                        Forgot password?
                      </Button>
                    </div>
                    <Input 
                      id="password" 
                      name="password" 
                      type="password" 
                      required 
                      className="h-12 bg-muted/30 border-none rounded-xl"
                    />
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button 
                    type="submit" 
                    className="w-full h-12 bg-primary hover:bg-primary/90 rounded-xl font-bold text-lg shadow-xl shadow-primary/20"
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Sparkles className="h-5 w-5 mr-2" />}
                    Sign In to Portal
                  </Button>
                  <p className="text-center text-sm text-muted-foreground">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" className="text-primary font-bold hover:underline">
                      Register Institution
                    </Link>
                  </p>
                </CardFooter>
              </form>
            </>
          )}
        </Card>

        <div className="text-center">
          <Button variant="ghost" size="sm" asChild className="text-muted-foreground hover:text-primary">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

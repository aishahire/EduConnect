
"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Bell, 
  Shield, 
  Camera,
  Save,
  Loader2,
  Lock,
  CheckCircle2,
  AlertCircle,
  Terminal,
  ShieldCheck,
  ShieldAlert
} from "lucide-react";
import { useUser, useFirestore, useStorage } from "@/firebase";
import { doc, updateDoc, serverTimestamp, getDocs, collection, query, limit } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";

type CollectionStatus = {
  name: string;
  status: 'loading' | 'success' | 'error';
  error?: string;
  path: string;
};

export default function SettingsPage() {
  const { user, loading: loadingUser } = useUser();
  const db = useFirestore();
  const storage = useStorage();
  const [submitting, setSubmitting] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("Profile");
  const [probes, setProbes] = React.useState<CollectionStatus[]>([]);

  const runDiagnostics = React.useCallback(async () => {
    if (!db || !user?.schoolId) return;

    const collectionsToProbe = [
      { name: "Schools Registry", path: `schools` },
      { name: "Global Users", path: `users` },
      { name: "Student Roster", path: `schools/${user.schoolId}/students` },
      { name: "Faculty Directory", path: `schools/${user.schoolId}/teachers` },
      { name: "Attendance Logs", path: `schools/${user.schoolId}/attendance` },
      { name: "Examination Data", path: `schools/${user.schoolId}/exams` },
      { name: "Academic Marks", path: `schools/${user.schoolId}/marks` },
      { name: "Homework Registry", path: `schools/${user.schoolId}/homework` },
      { name: "Institutional Broadcasts", path: `schools/${user.schoolId}/announcements` },
      { name: "Secure Conversations", path: `schools/${user.schoolId}/conversations` }
    ];

    setProbes(collectionsToProbe.map(c => ({ ...c, status: 'loading' })));

    for (const col of collectionsToProbe) {
      try {
        const q = query(collection(db, col.path), limit(1));
        await getDocs(q);
        setProbes(prev => prev.map(p => p.path === col.path ? { ...p, status: 'success' } : p));
      } catch (err: any) {
        setProbes(prev => prev.map(p => p.path === col.path ? { ...p, status: 'error', error: err.message } : p));
      }
    }
  }, [db, user?.schoolId]);

  React.useEffect(() => {
    if (activeTab === "Audit") {
      runDiagnostics();
    }
  }, [activeTab, runDiagnostics]);

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!db || !user) return;
    setSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const updateData = {
      name: formData.get("name") as string,
      phoneNumber: formData.get("phone") as string,
      updatedAt: serverTimestamp()
    };

    const userRef = doc(db, "users", user.uid);
    updateDoc(userRef, updateData)
      .then(() => {
        setSubmitting(false);
        toast({ title: "Settings Updated", description: "Your portal profile has been synced." });
      })
      .catch(async (e) => {
        setSubmitting(false);
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'update',
          requestResourceData: updateData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !storage || !db) return;

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${user.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      const userRef = doc(db, "users", user.uid);
      updateDoc(userRef, { photoURL: url })
        .then(() => {
          setUploading(false);
          toast({ title: "Photo Updated", description: "Institutional profile image refreshed." });
        })
        .catch(async (e) => {
          setUploading(false);
          const permissionError = new FirestorePermissionError({
            path: userRef.path,
            operation: 'update',
            requestResourceData: { photoURL: url },
          } satisfies SecurityRuleContext);
          errorEmitter.emit('permission-error', permissionError);
        });
    } catch (error) {
      console.error(error);
      setUploading(false);
      toast({ variant: "destructive", title: "Upload Failed" });
    }
  };

  if (loadingUser) return (
    <div className="py-32 flex flex-col items-center justify-center space-y-4">
      <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Loading System Parameters...</p>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-10">
      <div>
        <h1 className="text-4xl font-headline font-bold">System Terminal</h1>
        <p className="text-muted-foreground text-lg">Manage your institutional identity and audit real-time database permissions.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 space-y-2">
          {[
            { name: "Profile", icon: User },
            { name: "Audit", icon: Terminal },
            { name: "Security", icon: Lock },
            { name: "Notifications", icon: Bell }
          ].map((item) => (
            <Button 
              key={item.name}
              variant={activeTab === item.name ? "secondary" : "ghost"} 
              className={`w-full justify-start h-12 rounded-xl font-bold transition-all ${
                activeTab === item.name ? 'bg-primary/5 text-primary shadow-sm' : 'text-slate-500 hover:bg-slate-100'
              }`}
              onClick={() => setActiveTab(item.name)}
            >
              <item.icon className="h-5 w-5 mr-3" />
              {item.name}
            </Button>
          ))}
        </div>

        <div className="md:col-span-3 space-y-8">
          {activeTab === "Audit" ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <Card className="border-none shadow-2xl bg-slate-900 text-white rounded-[2.5rem] overflow-hidden">
                <CardHeader className="p-10 border-b border-white/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-3 text-2xl">
                        <Terminal className="h-6 w-6 text-primary" /> Registry Diagnostics
                      </CardTitle>
                      <CardDescription className="text-slate-400 mt-2">Verified synchronization between Auth and Database entities.</CardDescription>
                    </div>
                    <Badge className="bg-primary/20 text-primary border-none font-mono text-xs">v1.1.0-audit</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-10 space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <AuditItem label="Firebase UID" value={user?.uid} />
                    <AuditItem label="Registered Email" value={user?.email} />
                    <AuditItem 
                      label="Institutional Role" 
                      value={user?.role} 
                      status={user?.role ? "valid" : "missing"} 
                    />
                    <AuditItem 
                      label="Institutional ID" 
                      value={user?.schoolId} 
                      status={user?.schoolId ? "valid" : "missing"} 
                    />
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4" /> Live Permission Probe
                    </h3>
                    <div className="grid gap-3">
                      {probes.map((probe, i) => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-colors">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-200">{probe.name}</span>
                            <span className="text-[10px] font-mono text-slate-500">{probe.path}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {probe.status === 'loading' && <Loader2 className="h-4 w-4 animate-spin text-slate-500" />}
                            {probe.status === 'success' && (
                              <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-bold text-[9px] uppercase">
                                <CheckCircle2 className="h-3 w-3 mr-1" /> Access Granted
                              </Badge>
                            )}
                            {probe.status === 'error' && (
                              <div className="flex flex-col items-end gap-1">
                                <Badge className="bg-destructive/10 text-destructive border-none font-bold text-[9px] uppercase">
                                  <ShieldAlert className="h-3 w-3 mr-1" /> Access Denied
                                </Badge>
                                <span className="text-[8px] text-destructive/60 font-mono truncate max-w-[150px]">
                                  {probe.error}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="flex justify-center">
                <Button variant="outline" className="rounded-xl font-bold text-slate-500 border-slate-200" onClick={runDiagnostics}>
                  Re-Run Permission Probe
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
              <Card className="border-none shadow-xl bg-card rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-primary/5 p-8 border-b">
                  <CardTitle className="text-xl">Identity Settings</CardTitle>
                  <CardDescription>Update your professional profile information across the institution.</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-10">
                  <div className="flex flex-col items-center gap-6">
                    <div className="relative group">
                      <Avatar className="h-32 w-32 border-4 border-white shadow-2xl transition-transform group-hover:scale-105">
                        <AvatarImage src={user?.photoURL} />
                        <AvatarFallback className="text-4xl font-bold bg-primary/10 text-primary">{user?.name?.[0] || 'U'}</AvatarFallback>
                      </Avatar>
                      <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 cursor-pointer transition-all">
                        {uploading ? <Loader2 className="h-8 w-8 text-white animate-spin" /> : <Camera className="h-8 w-8 text-white" />}
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                      </label>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <p className="text-sm font-bold text-slate-900">{user?.role} Portal</p>
                        <Badge variant="outline" className="text-[8px] h-4 uppercase font-bold text-primary border-primary/20">Verified Identity</Badge>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{user?.email}</p>
                    </div>
                  </div>

                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Display Name</Label>
                        <Input name="name" defaultValue={user?.name} className="h-12 bg-muted/30 border-none rounded-xl" placeholder="Full legal name" />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Contact Number</Label>
                        <Input name="phone" defaultValue={user?.phoneNumber} placeholder="+1 XXX XXX XXXX" className="h-12 bg-muted/30 border-none rounded-xl" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Institutional Context (Read-Only)</Label>
                      <Input value={`${user?.schoolId || 'UNLINKED'}`} disabled className="h-12 bg-muted/10 border-none rounded-xl opacity-60 font-mono text-xs" />
                      <p className="text-[10px] text-muted-foreground italic">Your institutional ID is managed at the organizational level.</p>
                    </div>
                    <Button type="submit" className="w-full h-14 bg-primary font-bold rounded-2xl shadow-xl shadow-primary/20" disabled={submitting}>
                      {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                      Commit System Changes
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl bg-destructive/5 rounded-[2.5rem]">
                <CardHeader className="p-8 pb-4">
                  <CardTitle className="text-destructive flex items-center gap-2">
                    <Shield className="h-5 w-5" /> Safety & Integrity
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-8 pt-0">
                  <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                    Changing your primary authentication credentials or deleting account registry data is restricted by institutional policy. Please contact your IT director for manual security overrides.
                  </p>
                  <Button variant="outline" className="border-destructive/20 text-destructive hover:bg-destructive/10 rounded-xl font-bold h-11">
                    Request Security Override
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AuditItem({ label, value, status = "info" }: { label: string, value: any, status?: "info" | "valid" | "missing" }) {
  return (
    <div className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between">
      <div className="min-w-0 flex-1">
        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500">{label}</p>
        <p className="font-mono text-xs mt-1 font-bold text-slate-300 truncate">{value || "N/A"}</p>
      </div>
      <div className="flex items-center gap-2 ml-4 shrink-0">
        {status === "valid" && <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-bold text-[9px] uppercase h-6"><CheckCircle2 className="h-3 w-3 mr-1" /> Healthy</Badge>}
        {status === "missing" && <Badge className="bg-destructive/10 text-destructive border-none font-bold text-[9px] uppercase h-6"><AlertCircle className="h-3 w-3 mr-1" /> Broken</Badge>}
        {status === "info" && <Badge variant="outline" className="border-white/10 text-slate-500 font-bold text-[8px] uppercase h-6">System Info</Badge>}
      </div>
    </div>
  );
}


"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  Receipt, 
  CreditCard, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Download,
  History,
  TrendingUp,
  ArrowRight
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, where, orderBy, limit } from "firebase/firestore";

export default function FeeCenter() {
  const { user } = useUser();
  const db = useFirestore();

  const feesQ = useMemoFirebase(() => {
    if (!db || !user?.schoolId) return null;
    if (user.role === 'Student' || user.role === 'Parent') {
      const studentId = user.role === 'Student' ? user.uid : user.linkedStudentId;
      if (!studentId) return null;
      return query(
        collection(db, "schools", user.schoolId, "fees"),
        where("studentId", "==", studentId),
        orderBy("dueDate", "desc")
      );
    }
    return query(collection(db, "schools", user.schoolId, "fees"), orderBy("dueDate", "desc"), limit(20));
  }, [db, user]);

  const { data: fees, loading } = useCollection(feesQ);

  const totalPaid = fees?.filter(f => f.status === 'Paid').reduce((sum, f) => sum + (f.amount || 0), 0) || 0;
  const totalPending = fees?.filter(f => f.status !== 'Paid').reduce((sum, f) => sum + (f.amount || 0), 0) || 0;

  return (
    <div className="space-y-10 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-headline font-bold">Financial Center</h1>
          <p className="text-muted-foreground text-lg">Manage tuition fees, payments, and digital receipts.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 rounded-xl border-slate-200 font-bold">
            <History className="h-4 w-4 mr-2" /> Full Statement
          </Button>
          {(user?.role === 'Parent' || user?.role === 'Student') && (
            <Button className="h-11 bg-primary rounded-xl font-bold shadow-lg shadow-primary/20 px-8">
              <CreditCard className="h-4 w-4 mr-2" /> Pay Outstanding
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Total Paid</p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-headline font-bold text-emerald-600">${totalPaid.toLocaleString()}</p>
              <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-emerald-500 uppercase">
                <TrendingUp className="h-3 w-3" /> Verified Transactions
              </div>
            </div>
            <div className="h-14 w-14 rounded-3xl bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
          </div>
        </Card>

        <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8 border-l-4 border-amber-500">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Outstanding Balance</p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-4xl font-headline font-bold text-amber-600">${totalPending.toLocaleString()}</p>
              <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-amber-500 uppercase">
                <Clock className="h-3 w-3" /> Next Due: Oct 30
              </div>
            </div>
            <div className="h-14 w-14 rounded-3xl bg-amber-50 flex items-center justify-center text-amber-600">
              <Wallet className="h-7 w-7" />
            </div>
          </div>
        </Card>

        <Card className="border-none shadow-xl rounded-[2.5rem] bg-slate-900 text-white p-8 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-4">Wallet Status</p>
            <h3 className="text-2xl font-headline font-bold mb-4">Payment Methods</h3>
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl">
              <div className="h-8 w-10 bg-white/10 rounded-lg flex items-center justify-center text-xs font-bold italic">VISA</div>
              <p className="text-xs font-bold text-slate-300">•••• 4242</p>
              <Badge className="ml-auto bg-primary text-white border-none text-[8px] font-bold uppercase">Primary</Badge>
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 h-40 w-40 bg-primary/10 rounded-full blur-3xl" />
        </Card>
      </div>

      <Card className="border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden">
        <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-headline">Recent Fee Registry</CardTitle>
            <CardDescription>Comprehensive log of billing cycles and status.</CardDescription>
          </div>
          <Receipt className="h-8 w-8 text-slate-100" />
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="py-20 text-center animate-pulse">Accessing financial records...</div>
          ) : fees?.length === 0 ? (
            <div className="py-32 text-center">
              <AlertCircle className="h-16 w-16 text-slate-100 mx-auto mb-4" />
              <h3 className="text-xl font-headline font-bold text-slate-300">No active billing records found</h3>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-slate-50/50">
                <tr className="text-left text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  <th className="px-10 py-6">Transaction ID</th>
                  <th>Fee Type</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th className="px-10 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {fees?.map((fee: any) => (
                  <tr key={fee.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-10 py-6">
                      <p className="font-bold text-slate-900 uppercase">TXN-{fee.id.slice(0, 6)}</p>
                    </td>
                    <td><span className="font-bold text-slate-600">{fee.type || "Tuition Fee"}</span></td>
                    <td><span className="font-bold text-slate-400">{fee.dueDate || "N/A"}</span></td>
                    <td><span className="font-headline font-bold text-slate-900">${fee.amount}</span></td>
                    <td>
                      <Badge className={`${
                        fee.status === 'Paid' ? 'bg-emerald-50 text-emerald-600' :
                        fee.status === 'Overdue' ? 'bg-destructive/10 text-destructive' :
                        'bg-amber-50 text-amber-600'
                      } font-bold rounded-full border-none px-4 py-1`}>{fee.status}</Badge>
                    </td>
                    <td className="px-10 text-right">
                      <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl group-hover:bg-white group-hover:shadow-sm">
                        <Download className="h-4 w-4 text-primary" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

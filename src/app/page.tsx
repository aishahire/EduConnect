"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, ArrowRight, ShieldCheck, GraduationCap, BarChart3, MessageSquare, Globe, Zap, Bot, Star } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white selection:bg-primary/30">
      {/* Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-15%] left-[-5%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-15%] right-[-5%] w-[50%] h-[50%] bg-secondary/10 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] right-[10%] w-[10%] h-[10%] bg-amber-500/10 rounded-full blur-[80px]" />
      </div>

      <nav className="relative z-50 flex items-center justify-between px-6 py-6 md:px-12 max-w-7xl mx-auto backdrop-blur-md bg-white/40 mt-4 rounded-3xl border border-white/50 sticky top-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-headline font-bold text-xl shadow-lg shadow-primary/20">
            E
          </div>
          <span className="font-headline font-bold text-2xl tracking-tight">
            EduConnect <span className="text-primary italic">AI</span>
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8 font-medium text-sm text-muted-foreground">
          <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
          <Link href="#solutions" className="hover:text-primary transition-colors">Solutions</Link>
          <Link href="#pricing" className="hover:text-primary transition-colors font-bold text-primary">Pricing</Link>
          <Button variant="ghost" className="font-bold rounded-xl" asChild>
            <Link href="/login">Portal Login</Link>
          </Button>
          <Button className="bg-primary hover:bg-primary/90 font-bold px-6 shadow-lg shadow-primary/20 rounded-xl h-11" asChild>
            <Link href="/signup">Register School</Link>
          </Button>
        </div>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Globe className="h-6 w-6" />
        </Button>
      </nav>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="pt-24 pb-32 px-6 text-center max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-primary font-bold text-[10px] uppercase tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Star className="h-3 w-3 fill-primary" />
            Voted #1 School Management AI Platform
          </div>
          
          <h1 className="text-6xl md:text-[7.5rem] font-headline font-bold tracking-tighter leading-[0.85] mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            The OS for <br />
            <span className="text-primary italic">Modern Learning.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto font-body leading-relaxed mb-12 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            EduConnect AI merges enterprise-grade ERP with Gemini-powered intelligence to create a seamless, data-driven learning ecosystem for global institutions.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <Button size="lg" className="h-16 px-12 text-lg bg-primary hover:bg-primary/90 font-bold shadow-2xl shadow-primary/30 rounded-2xl group" asChild>
              <Link href="/signup">
                Get Started Free <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-16 px-12 text-lg font-bold border-2 hover:bg-muted/50 transition-all rounded-2xl">
              Watch Demo Video
            </Button>
          </div>

          <div className="mt-20 pt-20 border-t border-slate-100 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-50 grayscale hover:opacity-100 hover:grayscale-0 transition-all duration-700">
            <div className="flex items-center justify-center gap-2 font-headline font-bold text-xl">
              <Building2 className="h-6 w-6" /> INSTITUTION
            </div>
            <div className="flex items-center justify-center gap-2 font-headline font-bold text-xl">
              <Sparkles className="h-6 w-6" /> GENKIT.AI
            </div>
            <div className="flex items-center justify-center gap-2 font-headline font-bold text-xl">
              <Zap className="h-6 w-6" /> FAST.ED
            </div>
            <div className="flex items-center justify-center gap-2 font-headline font-bold text-xl">
              <ShieldCheck className="h-6 w-6" /> SECURE
            </div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="py-32 px-6 bg-slate-50/50" id="features">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24">
              <h2 className="text-4xl md:text-6xl font-headline font-bold mb-6 tracking-tight leading-none">Enterprise Intelligence. <br /><span className="text-muted-foreground/40">Built-in.</span></h2>
              <p className="text-muted-foreground text-xl max-w-2xl mx-auto">Every module is supercharged with predictive AI models to automate routine tasks and surface hidden growth opportunities.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[
                { 
                  title: "AI Growth Analysis", 
                  desc: "Predictive student performance modeling using multi-variate academic data from Gemini.", 
                  icon: BarChart3,
                  color: "bg-blue-500" 
                },
                { 
                  title: "Smart Disciplinary Tracker", 
                  desc: "AI severity assessment for incident reports with suggested administrative protocols.", 
                  icon: ShieldCheck,
                  color: "bg-purple-500" 
                },
                { 
                  title: "AI School Assistant", 
                  desc: "24/7 conversational support for students, parents, and faculty powered by Genkit flows.", 
                  icon: Bot,
                  color: "bg-emerald-500" 
                },
                { 
                  title: "Digital Portfolio", 
                  desc: "Comprehensive academic and extra-curricular history tracking for every student automatically.", 
                  icon: GraduationCap,
                  color: "bg-amber-500" 
                },
                { 
                  title: "Real-time Attendance", 
                  desc: "Automated low-attendance alerts and parent notification triggers using Cloud Messaging.", 
                  icon: Zap,
                  color: "bg-rose-500" 
                },
                { 
                  title: "Enterprise Security", 
                  desc: "Multi-tenant architecture with role-based access control and strict data isolation.", 
                  icon: ShieldCheck,
                  color: "bg-slate-800" 
                },
              ].map((feature, i) => (
                <div key={i} className="group p-10 rounded-[2.5rem] bg-white border border-border/50 hover:border-primary/50 transition-all hover:shadow-2xl hover:shadow-primary/5 duration-500">
                  <div className={`${feature.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-8 group-hover:scale-110 transition-transform shadow-xl`}>
                    <feature.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4 tracking-tight">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed text-base">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-950 text-white py-32 px-6 mt-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="col-span-1 md:col-span-1 space-y-8">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl">E</div>
              <span className="font-headline font-bold text-2xl tracking-tight">EduConnect AI</span>
            </div>
            <p className="text-slate-400 text-lg leading-relaxed">
              Leading the digital transformation of global educational institutions with accessible, intelligent ERP solutions.
            </p>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-widest text-slate-500">Platform</h4>
            <ul className="space-y-4 text-slate-400 text-base">
              <li><Link href="#" className="hover:text-white transition-colors">LMS Integration</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">AI Insights</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors text-primary font-bold">Pricing</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-widest text-slate-500">Security</h4>
            <ul className="space-y-4 text-slate-400 text-base">
              <li><Link href="#" className="hover:text-white transition-colors text-emerald-400">Data Isolation</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-white transition-colors">GDPR Compliance</Link></li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-widest text-slate-500">Institutional Access</h4>
            <p className="text-slate-400 text-sm">Join the ecosystem trusted by 2,500+ schools.</p>
            <div className="flex flex-col gap-3">
              <Button className="w-full bg-primary font-bold rounded-xl" asChild>
                <Link href="/signup">Get Started Free</Link>
              </Button>
              <Button variant="outline" className="w-full border-slate-800 text-white hover:bg-slate-900 rounded-xl" asChild>
                <Link href="/login">Portal Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-32 pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-500 text-xs font-medium">
          <p>&copy; EduConnect AI Platforms Inc. All institutional data encrypted.</p>
          <div className="flex gap-8">
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-white transition-colors">Security Center</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Building2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}

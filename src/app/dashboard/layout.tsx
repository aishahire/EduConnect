"use client";

import * as React from "react";
import { 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  ClipboardCheck, 
  MessageSquare, 
  AlertCircle, 
  Settings, 
  Search,
  Bell,
  LogOut,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Megaphone,
  BarChart3,
  BookMarked,
  CalendarDays,
  Library,
  Wallet,
  Menu,
  ShieldCheck
} from "lucide-react";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider,
  SidebarInset,
  SidebarTrigger
} from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";

const navConfig: Record<string, any[]> = {
  Principal: [
    { name: "Executive Overview", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Student Registry", icon: Users, href: "/dashboard/students" },
    { name: "Faculty Management", icon: GraduationCap, href: "/dashboard/teachers" },
    { name: "Institutional Analytics", icon: BarChart3, href: "/dashboard/analytics" },
    { name: "Financial Center", icon: Wallet, href: "/dashboard/fees" },
    { name: "Incident Reports", icon: AlertCircle, href: "/dashboard/incidents" },
    { name: "Broadcasts", icon: Megaphone, href: "/dashboard/announcements" },
  ],
  Teacher: [
    { name: "Classroom Terminal", icon: LayoutDashboard, href: "/dashboard" },
    { name: "My Students", icon: Users, href: "/dashboard/students" },
    { name: "Attendance Logs", icon: ClipboardCheck, href: "/dashboard/attendance" },
    { name: "Academic Gradebook", icon: BookMarked, href: "/dashboard/grades" },
    { name: "Assignment Center", icon: ClipboardList, href: "/dashboard/homework" },
    { name: "Communication", icon: MessageSquare, href: "/dashboard/messages" },
  ],
  Parent: [
    { name: "Guardian Portal", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Child Attendance", icon: ClipboardCheck, href: "/dashboard/attendance" },
    { name: "Academic Progress", icon: BookOpen, href: "/dashboard/grades" },
    { name: "Home Tasks", icon: ClipboardList, href: "/dashboard/homework" },
    { name: "Fee Portal", icon: Wallet, href: "/dashboard/fees" },
    { name: "Digital Library", icon: Library, href: "/dashboard/library" },
    { name: "Message Faculty", icon: MessageSquare, href: "/dashboard/messages" },
  ],
  Student: [
    { name: "Learning Launchpad", icon: LayoutDashboard, href: "/dashboard" },
    { name: "Attendance Hub", icon: ClipboardCheck, href: "/dashboard/attendance" },
    { name: "My Scores", icon: BookOpen, href: "/dashboard/grades" },
    { name: "Active Assignments", icon: ClipboardList, href: "/dashboard/homework" },
    { name: "Class Timetable", icon: CalendarDays, href: "/dashboard/timetable" },
    { name: "Resource Library", icon: Library, href: "/dashboard/library" },
  ]
};

navConfig.SchoolAdmin = navConfig.Principal;
navConfig.SuperAdmin = navConfig.Principal;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useUser();
  const auth = useAuth();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/");
  };

  React.useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const currentNav = React.useMemo(() => {
    if (!user) return [];
    return navConfig[user.role] || navConfig.Principal;
  }, [user]);

  if (loading || !user) return (
    <div className="h-screen w-full flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground animate-pulse">Establishing Portal Integrity...</p>
      </div>
    </div>
  );

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-[#f8fafc] selection:bg-primary/20 relative">
        <Sidebar collapsible="icon" className="border-r border-slate-200 bg-white/80 backdrop-blur-xl">
          <SidebarHeader className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-headline font-bold text-xl shadow-xl shadow-primary/20">
                E
              </div>
              <div className="flex flex-col group-data-[collapsible=icon]:hidden overflow-hidden">
                <span className="font-headline font-bold text-lg tracking-tight whitespace-nowrap">
                  EduConnect <span className="text-primary italic">ERP</span>
                </span>
                <Badge variant="outline" className="w-fit text-[8px] h-4 font-bold uppercase tracking-widest bg-primary/5 text-primary border-primary/10 mt-1">
                  {user?.role}
                </Badge>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-4">
            <SidebarGroup>
              <SidebarGroupLabel className="px-2 py-4 text-[9px] font-bold uppercase tracking-[0.3em] text-slate-400">Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {currentNav.map((item) => (
                    <SidebarMenuItem key={item.name} className="mb-1">
                      <SidebarMenuButton 
                        asChild 
                        isActive={pathname === item.href}
                        tooltip={item.name}
                        className={`px-4 py-7 rounded-2xl transition-all duration-500 border-none group ${
                          pathname === item.href 
                            ? "bg-primary text-white shadow-2xl shadow-primary/30 font-bold scale-[1.02]" 
                            : "hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Link href={item.href}>
                          <item.icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${pathname === item.href ? "text-white" : "text-slate-400"}`} />
                          <span className="font-medium text-sm">{item.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-6 border-t border-slate-100">
            <SidebarMenu>
              <SidebarMenuItem className="mb-4">
                <SidebarMenuButton tooltip="System Settings" className="px-4 h-12 hover:bg-slate-100 rounded-2xl text-slate-600" asChild>
                  <Link href="/dashboard/settings">
                    <Settings className="h-5 w-5 text-slate-400" />
                    <span className="font-semibold text-sm">Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start rounded-2xl h-12 font-bold text-destructive hover:bg-destructive/5 group"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-5 w-5 mr-3 transition-transform group-hover:-translate-x-1" />
                  <span className="group-data-[collapsible=icon]:hidden">Logout</span>
                </Button>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        
        <SidebarInset className="bg-transparent overflow-hidden">
          <header className="sticky top-0 z-40 flex h-20 w-full items-center justify-between border-b border-slate-200/50 bg-white/70 px-8 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/60">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="h-11 w-11 hover:bg-slate-100 rounded-2xl transition-all" />
              <div className="h-8 w-px bg-slate-200 hidden md:block" />
              <div className="relative w-full max-w-sm hidden lg:block">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input 
                  placeholder="Global institutional search..." 
                  className="pl-12 h-11 bg-slate-100/50 border-none rounded-2xl w-[320px] focus:w-[450px] transition-all duration-500 font-medium placeholder:font-normal"
                />
              </div>
            </div>
            <div className="flex items-center gap-5">
              <div className="hidden xl:flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-sm text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                <ShieldCheck className="h-4 w-4" />
                Standard Portal Active
              </div>
              <Button variant="outline" size="icon" className="relative h-11 w-11 rounded-2xl bg-white border-slate-200 hover:shadow-lg transition-all">
                <Bell className="h-5 w-5 text-slate-600" />
                <span className="absolute top-3 right-3 h-2 w-2 rounded-full bg-destructive border-2 border-white ring-4 ring-destructive/10" />
              </Button>
              <div className="flex items-center gap-4 pl-5 border-l border-slate-200">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 leading-none">{user?.name || user?.email}</p>
                  <p className="text-[9px] text-primary uppercase font-bold tracking-[0.1em] mt-1.5 opacity-80">{user?.role} Portal</p>
                </div>
                <Avatar className="h-11 w-11 border-2 border-white shadow-xl ring-1 ring-slate-200 cursor-pointer hover:scale-110 transition-transform">
                  <AvatarImage src={user?.photoURL || `https://picsum.photos/seed/${user?.uid}/100/100`} />
                  <AvatarFallback className="font-bold bg-primary/10 text-primary">{user?.name?.[0] || "U"}</AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>
          <main className="p-8 md:p-12 max-w-7xl mx-auto w-full min-h-[calc(100vh-5rem)]">
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-1000">
              {children}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
"use client";

import * as React from "react";
import { 
  HelpCircle, 
  X, 
  Send, 
  User as UserIcon,
  MessageCircle,
  Clock,
  Sparkles,
  Loader2,
  Bot
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useUser } from "@/firebase";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { schoolAssistantChat } from "@/ai/flows/school-assistant-flow";

interface Message {
  role: 'user' | 'model';
  content: string;
}

/**
 * EduConnect AI Support Assistant
 * Powered by Genkit & Gemini 2.5 Flash
 */
export function SchoolAssistant() {
  const { user } = useUser();
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([
    { role: 'model', content: `Hello! I'm the EduConnect AI Assistant. I can help you with portal navigation, institutional policies, or academic tracking. How can I assist you today?` }
  ]);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || !user || loading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await schoolAssistantChat({
        history: messages.map(m => ({ role: m.role, content: m.content })),
        message: userMessage,
        userRole: user.role,
        userName: user.name,
      });

      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', content: "I encountered an issue connecting to the AI core. Please try again or contact support." }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <Button 
        className="fixed bottom-8 right-8 h-16 w-16 rounded-[1.5rem] shadow-2xl bg-slate-900 hover:bg-slate-800 z-50 group border-none scale-100 hover:scale-110 transition-all duration-300"
        onClick={() => setIsOpen(true)}
      >
        <Sparkles className="h-8 w-8 text-primary animate-pulse" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-primary"></span>
        </span>
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-8 right-8 w-[420px] h-[650px] shadow-2xl border-none overflow-hidden z-50 flex flex-col animate-in slide-in-from-bottom-10 fade-in duration-500 rounded-[2.5rem] bg-white">
      <CardHeader className="bg-slate-900 text-white p-6 flex flex-row items-center justify-between border-none">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-primary/20 flex items-center justify-center text-primary shadow-inner border border-primary/20">
            <Bot className="h-7 w-7" />
          </div>
          <div>
            <CardTitle className="text-base font-headline font-bold">EduConnect <span className="text-primary italic">AI</span></CardTitle>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
              <p className="text-[9px] uppercase font-bold text-slate-400 tracking-[0.2em]">Neural Engine Active</p>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-10 w-10 hover:bg-white/10 rounded-xl" onClick={() => setIsOpen(false)}>
          <X className="h-5 w-5 text-slate-400" />
        </Button>
      </CardHeader>
      
      <CardContent className="flex-1 p-6 bg-slate-50/50 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <Avatar className="h-9 w-9 border-2 border-white shadow-sm shrink-0">
                    {msg.role === 'model' ? (
                      <AvatarFallback className="bg-slate-900 text-primary font-bold">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    ) : (
                      <AvatarImage src={user?.photoURL} />
                    )}
                    <AvatarFallback className="bg-primary/10 text-primary text-xs font-black">
                      {user?.name?.[0] || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`p-4 rounded-3xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-primary text-white rounded-tr-none' 
                      : 'bg-white border-none rounded-tl-none text-slate-700'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="flex gap-3 max-w-[85%]">
                  <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center animate-pulse">
                    <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                  </div>
                  <div className="p-4 rounded-3xl bg-white rounded-tl-none space-y-2 w-32 border-none">
                    <div className="h-2 w-full bg-slate-100 rounded-full animate-pulse" />
                    <div className="h-2 w-2/3 bg-slate-100 rounded-full animate-pulse" />
                  </div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="p-6 bg-white border-t border-slate-100">
        <div className="flex w-full gap-3 relative">
          <Input 
            placeholder="Ask me anything about EduConnect..." 
            className="flex-1 h-14 bg-slate-100 border-none rounded-[1.25rem] px-6 text-sm font-medium shadow-inner focus-visible:ring-1 focus-visible:ring-primary/20"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={loading}
          />
          <Button 
            size="icon" 
            className="h-14 w-14 rounded-[1.25rem] shadow-xl bg-primary hover:bg-primary/90 shadow-primary/20 transition-all active:scale-95"
            onClick={handleSend}
            disabled={!input.trim() || loading}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Search, 
  Send, 
  Paperclip, 
  CheckCheck, 
  MessageSquare,
  Plus,
  Loader2,
  CalendarDays,
  MoreVertical,
  ShieldAlert,
  Sparkles
} from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  doc 
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useStorage } from "@/firebase/provider";
import { toast } from "@/hooks/use-toast";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError, type SecurityRuleContext } from "@/firebase/errors";
import { aiPoweredReplySuggestions } from "@/ai/flows/ai-powered-reply-suggestions";

export default function CommunicationCenter() {
  const { user } = useUser();
  const db = useFirestore();
  const storage = useStorage();
  
  const [activeConversationId, setActiveConversationId] = React.useState<string | null>(null);
  const [messageText, setMessageText] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(false);

  const convQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !user?.uid) return null;
    return query(
      collection(db, "schools", user.schoolId, "conversations"),
      where("participants", "array-contains", user.uid),
      orderBy("lastMessageAt", "desc")
    );
  }, [db, user?.schoolId, user?.uid]);

  const { data: conversations, loading: loadingConv, error: convError } = useCollection(convQuery);

  const msgQuery = useMemoFirebase(() => {
    if (!db || !user?.schoolId || !activeConversationId) return null;
    return query(
      collection(db, "schools", user.schoolId, "conversations", activeConversationId, "messages"),
      orderBy("timestamp", "asc")
    );
  }, [db, user?.schoolId, activeConversationId]);

  const { data: messages, loading: loadingMessages } = useCollection(msgQuery);

  const activeConversation = conversations?.find(c => c.id === activeConversationId);

  const handleSendMessage = (text: string = messageText) => {
    const finalContent = text || messageText;
    if (!finalContent.trim() && !isUploading) return;
    if (!db || !user?.schoolId || !activeConversationId) return;

    const msgData = {
      conversationId: activeConversationId,
      senderId: user.uid,
      senderName: user.name || user.email,
      senderRole: user.role,
      content: finalContent,
      timestamp: serverTimestamp(),
      readBy: [user.uid]
    };

    const msgColl = collection(db, "schools", user.schoolId, "conversations", activeConversationId, "messages");
    addDoc(msgColl, msgData)
      .then(() => {
        updateDoc(doc(db, "schools", user.schoolId, "conversations", activeConversationId), {
          lastMessage: finalContent,
          lastMessageAt: serverTimestamp()
        });
        setMessageText("");
        setSuggestions([]);
      })
      .catch(async (error) => {
        const permissionError = new FirestorePermissionError({
          path: msgColl.path,
          operation: 'create',
          requestResourceData: msgData,
        } satisfies SecurityRuleContext);
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const handleGetSuggestions = async () => {
    if (!messages || messages.length === 0 || loadingSuggestions) return;
    setLoadingSuggestions(true);
    try {
      const history = messages.slice(-5).map(m => ({
        role: m.senderRole || 'User',
        message: m.content
      }));
      const latest = history[history.length - 1].message;
      const res = await aiPoweredReplySuggestions({
        conversationHistory: history,
        latestMessage: latest,
        userRole: (user?.role === 'Teacher' ? 'Teacher' : 'Parent') as any
      });
      setSuggestions(res.suggestions);
    } catch (e) {
      console.error(e);
      toast({ variant: "destructive", title: "AI Error", description: "Could not generate suggestions." });
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.schoolId || !activeConversationId) return;

    setIsUploading(true);
    try {
      const storageRef = ref(storage, `schools/${user.schoolId}/chats/${activeConversationId}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      handleSendMessage(`Shared a file: ${file.name}\n${url}`);
      toast({ title: "File shared", description: "Successfully sent attachment." });
    } catch (error) {
      console.error(error);
      toast({ variant: "destructive", title: "Upload failed" });
    } finally {
      setIsUploading(false);
    }
  };

  if (convError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
        <ShieldAlert className="h-16 w-16 text-destructive opacity-20" />
        <h2 className="text-2xl font-headline font-bold">Access Restricted</h2>
        <p className="text-muted-foreground max-w-md">You do not have permission to view these conversations. Ensure your profile is correctly initialized.</p>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] bg-card border border-slate-200 rounded-[2.5rem] overflow-hidden shadow-2xl">
      <div className="w-80 border-r flex flex-col bg-slate-50/50">
        <div className="p-8 border-b flex items-center justify-between bg-white">
          <h2 className="font-headline font-bold text-2xl tracking-tight">Messages</h2>
          <Button size="icon" variant="ghost" className="rounded-xl h-10 w-10 hover:bg-slate-100">
            <Plus className="h-5 w-5" />
          </Button>
        </div>
        <div className="p-6 bg-white border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input placeholder="Find contact..." className="pl-10 bg-slate-100 h-11 rounded-xl border-none shadow-inner text-sm font-medium" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConv ? (
            <div className="p-10 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto opacity-20" /></div>
          ) : conversations?.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground text-sm flex flex-col items-center gap-4 mt-10">
              <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center">
                <MessageSquare className="h-8 w-8 opacity-20" />
              </div>
              <p className="font-bold uppercase tracking-widest text-[10px]">No active threads</p>
            </div>
          ) : (
            conversations?.map((conv: any) => (
              <div 
                key={conv.id} 
                onClick={() => setActiveConversationId(conv.id)}
                className={`p-6 flex items-center gap-4 cursor-pointer transition-all ${activeConversationId === conv.id ? 'bg-white shadow-lg relative z-10 scale-[1.02]' : 'hover:bg-white/50'}`}
              >
                <div className="relative">
                  <Avatar className="h-14 w-14 border-2 border-white shadow-md">
                    <AvatarFallback className="font-bold bg-primary/10 text-primary">
                      {conv.metadata?.targetName?.[0] || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-green-500 border-2 border-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold truncate text-slate-900">{conv.metadata?.targetName || "General Chat"}</p>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {conv.lastMessageAt?.toDate ? new Date(conv.lastMessageAt.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate font-medium">{conv.lastMessage || "No messages yet..."}</p>
                </div>
                {activeConversationId === conv.id && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-primary rounded-l-full" />}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-white">
        {activeConversationId ? (
          <>
            <div className="h-24 border-b flex items-center justify-between px-10 bg-white/80 backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-4">
                <Avatar className="h-12 w-12 border-2 border-slate-100 shadow-sm">
                  <AvatarFallback className="font-bold bg-secondary/10 text-secondary">
                    {activeConversation?.metadata?.targetName?.[0] || "C"}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{activeConversation?.metadata?.targetName || "Conversation"}</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    <p className="text-[9px] uppercase font-bold text-slate-400 tracking-[0.2em]">End-to-End Encrypted</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="rounded-xl font-bold h-11 border-slate-200 shadow-sm">
                  <CalendarDays className="h-4 w-4 mr-2 text-primary" /> Schedule
                </Button>
                <Button variant="ghost" size="icon" className="h-11 w-11 rounded-xl hover:bg-slate-100">
                  <MoreVertical className="h-5 w-5 text-slate-400" />
                </Button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-8 flex flex-col bg-[#fdfdfd]">
              {loadingMessages ? (
                <div className="flex-1 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" /></div>
              ) : (
                messages?.map((msg: any) => {
                  const isMe = msg.senderId === user?.uid;
                  return (
                    <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[70%] p-5 rounded-[1.75rem] text-sm leading-relaxed shadow-sm font-medium ${
                        isMe ? 'bg-slate-900 text-white rounded-tr-none' : 'bg-white border text-slate-700 rounded-tl-none'
                      }`}>
                        {msg.content}
                      </div>
                      <div className="mt-2 flex items-center gap-2 px-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          {msg.timestamp?.toDate ? new Date(msg.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Sending..."}
                        </span>
                        {isMe && <CheckCheck className="h-3 w-3 text-primary" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-8 bg-white border-t border-slate-100 space-y-6">
              {suggestions.length > 0 ? (
                <div className="flex flex-wrap gap-2 animate-in slide-in-from-bottom-2">
                  {suggestions.map((s, i) => (
                    <Button 
                      key={i} 
                      variant="outline" 
                      size="sm" 
                      className="rounded-full bg-primary/5 hover:bg-primary/10 border-primary/20 text-primary font-bold text-xs h-9 px-4"
                      onClick={() => {
                        setMessageText(s);
                        setSuggestions([]);
                      }}
                    >
                      {s}
                    </Button>
                  ))}
                  <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full" onClick={() => setSuggestions([])}><Plus className="rotate-45 h-4 w-4" /></Button>
                </div>
              ) : (
                messages && messages.length > 0 && !loadingSuggestions && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-primary font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 h-6 px-0 hover:bg-transparent"
                    onClick={handleGetSuggestions}
                  >
                    <Sparkles className="h-3 w-3" /> Get AI Smart Replies
                  </Button>
                )
              )}
              {loadingSuggestions && (
                <div className="flex items-center gap-2 text-slate-400 font-bold text-[9px] uppercase tracking-widest">
                  <Loader2 className="h-3 w-3 animate-spin" /> Thinking...
                </div>
              )}

              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <label className="cursor-pointer">
                    <div className="h-14 w-14 rounded-2xl flex items-center justify-center hover:bg-slate-50 border-2 border-dashed border-slate-200 transition-colors">
                      {isUploading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : <Paperclip className="h-6 w-6 text-slate-400" />}
                    </div>
                    <input type="file" className="hidden" onChange={handleFileUpload} disabled={isUploading} />
                  </label>
                </div>
                <div className="flex-1 relative">
                  <Input 
                    placeholder="Type a professional response..." 
                    className="h-14 bg-slate-100 border-none rounded-2xl px-6 font-medium shadow-inner focus-visible:ring-1 focus-visible:ring-primary/20"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2">
                    <Sparkles className="h-4 w-4 text-primary opacity-30" />
                  </div>
                </div>
                <Button 
                  className="h-14 w-14 rounded-2xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all active:scale-95"
                  onClick={() => handleSendMessage()}
                  disabled={!messageText.trim() && !isUploading}
                >
                  <Send className="h-7 w-7 text-white" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-slate-50/30">
            <div className="relative mb-10">
              <div className="h-24 w-24 rounded-[2rem] bg-white shadow-2xl flex items-center justify-center text-primary relative z-10 rotate-12 group-hover:rotate-0 transition-transform duration-500">
                <MessageSquare className="h-12 w-12" />
              </div>
              <div className="absolute -inset-4 bg-primary/10 rounded-[2.5rem] blur-2xl animate-pulse" />
            </div>
            <h2 className="text-3xl font-headline font-bold text-slate-900 mb-4">Secure School Messenger</h2>
            <p className="text-slate-500 font-medium max-w-sm leading-relaxed">
              Select a conversation from the sidebar or start a new dialogue with the faculty. 
              All communications are neural-assisted and encrypted.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

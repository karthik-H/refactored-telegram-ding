import { useState, useRef, useEffect } from "react";
import { useCreateConversation, useConversations, useConversation, Message } from "@/hooks/use-conversations";
import { Send, Bot, User, Plus, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

export default function Coach() {
  const { user } = useAuth();
  const { data: conversations, refetch: refetchConversations } = useConversations();
  const { mutate: createConversation, isPending: isCreating } = useCreateConversation();
  
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streamedMessages, setStreamedMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Set default conversation if available
  useEffect(() => {
    if (conversations && conversations.length > 0 && !selectedId) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  // Fetch full conversation details when selected
  const { data: activeConversation } = useConversation(selectedId || 0);

  // Sync active conversation messages to local state for streaming additions
  useEffect(() => {
    if (activeConversation?.messages) {
      setStreamedMessages(activeConversation.messages);
    }
  }, [activeConversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [streamedMessages]);

  const handleNewChat = () => {
    createConversation("New Coaching Session", {
      onSuccess: (newConv) => {
        setSelectedId(newConv.id);
      }
    });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedId) return;

    const userMsg: Message = {
      id: Date.now(),
      role: "user",
      content: input,
      createdAt: new Date().toISOString()
    };

    setStreamedMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch(`/api/conversations/${selectedId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg.content }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString()
      };

      setStreamedMessages(prev => [...prev, assistantMsg]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                assistantMsg.content += data.content;
                setStreamedMessages(prev => [
                  ...prev.slice(0, -1),
                  { ...assistantMsg }
                ]);
              }
            } catch (e) {
              // Ignore parse errors for partial chunks
            }
          }
        }
      }
    } catch (error) {
      console.error("Streaming error:", error);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] md:h-[calc(100vh-64px)] flex gap-6">
      {/* Sidebar - Hidden on mobile */}
      <div className="hidden md:flex flex-col w-72 bg-white rounded-3xl border border-border shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border">
          <button
            onClick={handleNewChat}
            disabled={isCreating}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
          >
            {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            New Session
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations?.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setSelectedId(conv.id)}
              className={cn(
                "w-full text-left px-4 py-3 rounded-xl text-sm transition-all truncate",
                selectedId === conv.id
                  ? "bg-secondary text-primary font-semibold"
                  : "text-muted-foreground hover:bg-slate-50"
              )}
            >
              {conv.title}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 bg-white rounded-3xl border border-border shadow-sm flex flex-col overflow-hidden relative">
        {selectedId ? (
          <>
            {/* Header */}
            <div className="p-4 border-b border-border bg-white z-10 flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <Bot className="w-6 h-6" />
                 </div>
                 <div>
                    <h3 className="font-semibold text-foreground">AI Quit Coach</h3>
                    <p className="text-xs text-muted-foreground">Always here to support you</p>
                 </div>
               </div>
               
               {/* Mobile new chat button */}
               <button 
                 onClick={handleNewChat}
                 className="md:hidden p-2 rounded-full bg-slate-100 text-slate-600"
               >
                 <Plus className="w-5 h-5" />
               </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50/50">
              {streamedMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50 p-8">
                  <Bot className="w-16 h-16 mb-4 text-primary" />
                  <h3 className="text-xl font-bold mb-2">How can I help today?</h3>
                  <p className="text-sm max-w-md">I can help you manage cravings, track your triggers, or just chat when things get tough.</p>
                </div>
              ) : (
                streamedMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "flex gap-4 max-w-2xl",
                      msg.role === "user" ? "ml-auto flex-row-reverse" : ""
                    )}
                  >
                    <div className={cn(
                        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                        msg.role === "user" ? "bg-accent text-white" : "bg-primary text-white"
                    )}>
                      {msg.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                        "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                        msg.role === "user" 
                            ? "bg-white text-foreground rounded-tr-none border border-border" 
                            : "bg-primary text-white rounded-tl-none shadow-primary/20"
                    )}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              {isStreaming && (
                <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4" />
                    </div>
                    <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none border border-border flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-75" />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-150" />
                    </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-border">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  disabled={isStreaming}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isStreaming}
                  className="bg-primary text-white p-3 rounded-xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/20"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                <MessageCircle className="w-10 h-10 text-slate-300" />
            </div>
            <p>Select a session or start a new chat to begin.</p>
            <button
                onClick={handleNewChat}
                className="mt-6 bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary/90 transition-all"
            >
                Start New Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

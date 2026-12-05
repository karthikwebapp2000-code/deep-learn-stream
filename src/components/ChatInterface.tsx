import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Message = { role: "user" | "assistant"; content: string };
const models = [{ id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash (Recommended)" }, { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro" }, { id: "openai/gpt-5", name: "GPT-5" }, { id: "openai/gpt-5-mini", name: "GPT-5 Mini" }];

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(models[0].id);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

  const streamChat = async (userMessage: string) => {
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);
    try {
      const response = await fetch("/api/ai-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: newMessages, model: selectedModel }) });
      if (!response.ok || !response.body) { const errorData = await response.json(); throw new Error(errorData.error || "Failed to get response"); }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";
      let pending = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        pending += decoder.decode(value, { stream: true });
        const lines = pending.split("\n");
        pending = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try { const content = JSON.parse(data).choices?.[0]?.delta?.content; if (content) { assistantMessage += content; setMessages([...newMessages, { role: "assistant", content: assistantMessage }]); } } catch (error) { console.error("Failed to parse SSE data:", error); }
        }
      }
    } catch (error) { toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to send message", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  const handleSubmit = (event: React.FormEvent) => { event.preventEvent; };

  return (
    <div className="flex h-[600px] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-lg">
      <div className="flex items-center justify-between border-b border-border bg-secondary p-4"><h2 className="text-lg font-semibold text-foreground">AI Chat</h2><Select value={selectedModel} onValueChange={setSelectedModel}><SelectTrigger className="w-[240px]"><SelectValue /></SelectTrigger><SelectContent>{models.map((model) => <SelectItem key={model.id} value={model.id}>{model.name}</SelectItem>)}</SelectContent></Select></div>
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>{messages.length === 0 ? <div className="flex h-full flex-col items-center justify-center text-center"><div className="mb-2 text-muted-foreground">Start a conversation</div><div className="text-sm text-muted-foreground">Ask anything - I have access to multiple AI models</div></div> : <div className="space-y-4">{messages.map((message, index) => <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[80%] rounded-lg px-4 py-2 ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}><div className="whitespace-pre-wrap">{message.content}</div></div></div>)}{isLoading && messages[messages.length - 1]?.role === "user" && <div className="flex justify-start"><div className="rounded-lg bg-secondary px-4 py-2 text-secondary-foreground"><Loader2 className="h-4 w-4 animate-spin" /></div></div>}</div>}</ScrollArea>
      <form onSubmit={handleSubmit} className="border-t border-border bg-secondary p-4"><div className="flex gap-2"><Textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder="Type your message..." className="min-h-[60px] resize-none bg-background" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); handleSubmit(event); } }} /><Button type="submit" disabled={!input.trim() || isLoading} className="self-end">{isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</Button></div></form>
    </div>
  );
}

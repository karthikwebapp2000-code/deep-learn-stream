import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

type AIMode = "code-generation" | "ui-design" | "presentation" | "documentation" | "web-design" | "ecommerce" | "ux-design";
type Message = { role: "user" | "assistant"; content: string };
const aiModes = [{ id: "code-generation", name: "Code Generation (Copilot/Replit)", systemPrompt: "You are an expert coding assistant. Generate clean, efficient, well-documented code." }, { id: "ui-design", name: "UI Generation (V0/Wegic)", systemPrompt: "You are a UI design expert. Create beautiful, responsive component designs." }, { id: "presentation", name: "Presentations (Gamma/Beautiful)", systemPrompt: "You are a presentation expert. Create engaging slide content." }, { id: "web-design", name: "Web Design (Framer/Webflow)", systemPrompt: "You are a web design expert. Create modern, animated website designs." }, { id: "documentation", name: "Documentation", systemPrompt: "You are a technical documentation expert. Create clear documentation with examples." }, { id: "ecommerce", name: "E-commerce (10web)", systemPrompt: "You are an e-commerce expert. Design complete online store solutions." }, { id: "ux-design", name: "UX Design (UXmagic/Lumi)", systemPrompt: "You are a UX design expert. Create user flows and wireframes." }] as const;

export function UnifiedAIInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<AIMode>("code-generation");
  const { toast } = useToast();

  const streamChat = async (userMessage: string) => {
    const mode = aiModes.find((item) => item.id === selectedMode);
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);
    try {
      const response = await fetch("/api/ai-chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: [{ role: "system", content: mode?.systemPrompt || "" }, ...newMessages], model: "google/gemini-2.5-flash" }) });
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
        for (const line of lines) { if (!line.startsWith("data: ")) continue; const data = line.slice(6); if (data === "[DONE]") continue; try { const content = JSON.parse(data).choices?.[0]?.delta?.content; if (content) { assistantMessage += content; setMessages([...newMessages, { role: "assistant", content: assistantMessage }]); } } catch (error) { console.error("Failed to parse SSE data:", error); } }
      }
    } catch (error) { toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to send message", variant: "destructive" }); }
    finally { setIsLoading(false); }
  };

  const handleSubmit = (event: React.FormEvent) => { event.preventDefault(); if (!input.trim() || isLoading) return; streamChat(input.trim()); setInput(""); };

  return (
    <Card className="border-border bg-card"><CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Unified AI Intelligence</CardTitle><Select value={selectedMode} onValueChange={(value) => setSelectedMode(value as AIMode)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{aiModes.map((mode) => <SelectItem key={mode.id} value={mode.id}>{mode.name}</SelectItem>)}</SelectContent></Select></CardHeader><CardContent><div className="flex h-[500px] flex-col"><ScrollArea className="mb-4 flex-1 pr-4">{messages.length === 0 ? <div className="flex h-full flex-col items-center justify-center p-8 text-center"><Sparkles className="mb-4 h-12 w-12 text-primary" /><p className="mb-2 text-muted-foreground">Select an AI mode and start creating</p><p className="text-sm text-muted-foreground">This unified interface combines the power of multiple AI tools</p></div> : <div className="space-y-4">{messages.map((message, index) => <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[85%] rounded-lg px-4 py-3 ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}><div className="whitespace-pre-wrap break-words">{message.content}</div></div></div>)}{isLoading && messages[messages.length - 1]?.role === "user" && <div className="flex justify-start"><div className="rounded-lg bg-secondary px-4 py-3 text-secondary-foreground"><Loader2 className="h-4 w-4 animate-spin" /></div></div>}</div>}</ScrollArea><form onSubmit={handleSubmit} className="flex gap-2"><Textarea value={input} onChange={(event) => setInput(event.target.value)} placeholder={`Describe what you want to create with ${aiModes.find((mode) => mode.id === selectedMode)?.name}...`} className="min-h-[80px] resize-none bg-background" onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); handleSubmit(event); } }} /><Button type="submit" disabled={!input.trim() || isLoading} className="self-end">{isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}</Button></form></div></CardContent></Card>
  );
}

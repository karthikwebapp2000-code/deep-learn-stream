import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ScrollArea } from "@/components/ui/scroll-area";

type AIMode = 
  | "code-generation" 
  | "ui-design" 
  | "presentation" 
  | "documentation"
  | "web-design"
  | "ecommerce"
  | "ux-design";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const aiModes = [
  { id: "code-generation", name: "Code Generation (Copilot/Replit)", systemPrompt: "You are an expert coding assistant like GitHub Copilot. Generate clean, efficient, well-documented code. Provide explanations and best practices." },
  { id: "ui-design", name: "UI Generation (V0/Wegic)", systemPrompt: "You are a UI design expert like V0 AI. Create beautiful, responsive component designs with detailed implementations. Focus on modern design patterns and accessibility." },
  { id: "presentation", name: "Presentations (Gamma/Beautiful)", systemPrompt: "You are a presentation expert like Gamma AI. Create engaging slide content with clear structure, compelling visuals suggestions, and storytelling elements." },
  { id: "web-design", name: "Web Design (Framer/Webflow)", systemPrompt: "You are a web design expert like Framer. Create modern, animated website designs with detailed layouts, interactions, and responsive considerations." },
  { id: "documentation", name: "Documentation", systemPrompt: "You are a technical documentation expert. Create clear, comprehensive documentation with examples, best practices, and user-friendly explanations." },
  { id: "ecommerce", name: "E-commerce (10web)", systemPrompt: "You are an e-commerce expert like 10web. Design complete online store solutions including product pages, checkout flows, and conversion optimization." },
  { id: "ux-design", name: "UX Design (UXmagic/Lumi)", systemPrompt: "You are a UX design expert. Create user flows, wireframes, and experience optimizations focused on usability and user satisfaction." },
];

export function UnifiedAIInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState<AIMode>("code-generation");
  const { toast } = useToast();

  const streamChat = async (userMessage: string) => {
    const mode = aiModes.find(m => m.id === selectedMode);
    const newMessages = [...messages, { role: "user" as const, content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            messages: [
              { role: "system", content: mode?.systemPrompt || "" },
              ...newMessages
            ],
            model: "google/gemini-2.5-flash",
          }),
        }
      );

      if (!response.ok || !response.body) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get response");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                assistantMessage += content;
                setMessages([...newMessages, { role: "assistant", content: assistantMessage }]);
              }
            } catch (e) {
              console.error("Failed to parse SSE data:", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    streamChat(input.trim());
    setInput("");
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Unified AI Intelligence
        </CardTitle>
        <Select value={selectedMode} onValueChange={(value) => setSelectedMode(value as AIMode)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {aiModes.map((mode) => (
              <SelectItem key={mode.id} value={mode.id}>
                {mode.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col h-[500px]">
          <ScrollArea className="flex-1 pr-4 mb-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <Sparkles className="h-12 w-12 text-primary mb-4" />
                <p className="text-muted-foreground mb-2">Select an AI mode and start creating</p>
                <p className="text-sm text-muted-foreground">
                  This unified interface combines the power of multiple AI tools
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message, idx) => (
                  <div
                    key={idx}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-4 py-3 ${
                        message.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      <div className="whitespace-pre-wrap break-words">{message.content}</div>
                    </div>
                  </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === "user" && (
                  <div className="flex justify-start">
                    <div className="bg-secondary text-secondary-foreground rounded-lg px-4 py-3">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>

          <form onSubmit={handleSubmit} className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Describe what you want to create with ${aiModes.find(m => m.id === selectedMode)?.name}...`}
              className="min-h-[80px] resize-none bg-background"
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
            />
            <Button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="self-end"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}

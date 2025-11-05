import { Brain, Sparkles, Zap } from "lucide-react";

export function Hero() {
  return (
    <div className="relative overflow-hidden py-20 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary to-background opacity-50" />
      
      <div className="relative max-w-5xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-primary/20">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">
            Powered by Multiple AI Models
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-foreground leading-tight">
          Your Gateway to
          <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Advanced AI
          </span>
        </h1>

        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Access the best AI models including Google Gemini and OpenAI GPT-5 in one unified platform. 
          Get intelligent responses, research capabilities, and more.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-8">
          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all duration-300">
            <Brain className="h-10 w-10 text-primary mb-4 mx-auto" />
            <h3 className="font-semibold text-lg mb-2 text-foreground">Multiple Models</h3>
            <p className="text-sm text-muted-foreground">
              Switch between Gemini and GPT-5 models for optimal results
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all duration-300">
            <Zap className="h-10 w-10 text-accent mb-4 mx-auto" />
            <h3 className="font-semibold text-lg mb-2 text-foreground">Real-time Streaming</h3>
            <p className="text-sm text-muted-foreground">
              Get instant responses with streaming for natural conversations
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 hover:border-primary/50 transition-all duration-300">
            <Sparkles className="h-10 w-10 text-primary mb-4 mx-auto" />
            <h3 className="font-semibold text-lg mb-2 text-foreground">Smart Integration</h3>
            <p className="text-sm text-muted-foreground">
              Seamlessly integrated research and conversational AI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

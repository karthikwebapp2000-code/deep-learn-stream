import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Brain, Code, Palette, Zap, BookOpen, Sparkles } from "lucide-react";

interface AITool {
  name: string;
  category: string;
  description: string;
  capabilities: string[];
  intelligenceType: "fluid" | "crystallized" | "hybrid";
  available: boolean;
}

const aiTools: AITool[] = [
  // Fluid Intelligence - Problem Solving & Creation
  {
    name: "Code Generation",
    category: "Development",
    description: "GitHub Copilot, Replit AI style code generation",
    capabilities: ["Code completion", "Bug fixing", "Refactoring", "Documentation"],
    intelligenceType: "fluid",
    available: true
  },
  {
    name: "UI Generation",
    category: "Design",
    description: "V0 AI, Wegic AI, Blink.new style interface creation",
    capabilities: ["Component generation", "Responsive design", "Accessibility", "Prototyping"],
    intelligenceType: "fluid",
    available: true
  },
  {
    name: "Web Design",
    category: "Design",
    description: "Framer, Webflow, Wix AI, Relume capabilities",
    capabilities: ["Landing pages", "Full websites", "Animations", "Interactions"],
    intelligenceType: "fluid",
    available: true
  },
  {
    name: "Presentation Creation",
    category: "Content",
    description: "Gamma AI, Beautiful.ai style presentations",
    capabilities: ["Slide generation", "Visual layouts", "Data visualization", "Storytelling"],
    intelligenceType: "hybrid",
    available: true
  },
  {
    name: "Design to Code",
    category: "Development",
    description: "Teleport, Codedesign, Figma AI capabilities",
    capabilities: ["Figma to code", "Design systems", "Component export", "Theme generation"],
    intelligenceType: "fluid",
    available: true
  },
  {
    name: "E-commerce",
    category: "Business",
    description: "10web style e-commerce generation",
    capabilities: ["Store creation", "Product pages", "Checkout flows", "Payment integration"],
    intelligenceType: "hybrid",
    available: true
  },
  {
    name: "UX Design",
    category: "Design",
    description: "UXmagic.ai, Lumi.new style UX optimization",
    capabilities: ["User flows", "Wireframes", "Personas", "Journey maps"],
    intelligenceType: "hybrid",
    available: true
  },
  {
    name: "Image Generation",
    category: "Creative",
    description: "Leap AI, advanced image creation",
    capabilities: ["Text to image", "Image editing", "Style transfer", "Background removal"],
    intelligenceType: "fluid",
    available: true
  },
  // Crystallized Intelligence - Knowledge & Templates
  {
    name: "Documentation",
    category: "Knowledge",
    description: "Technical documentation and knowledge bases",
    capabilities: ["API docs", "User guides", "Tutorials", "FAQs"],
    intelligenceType: "crystallized",
    available: true
  },
  {
    name: "Design Systems",
    category: "Knowledge",
    description: "Component libraries and design patterns",
    capabilities: ["UI patterns", "Best practices", "Accessibility standards", "Templates"],
    intelligenceType: "crystallized",
    available: true
  },
  {
    name: "Code Templates",
    category: "Knowledge",
    description: "Boilerplates and starter templates",
    capabilities: ["Project templates", "Code snippets", "Architecture patterns", "Examples"],
    intelligenceType: "crystallized",
    available: true
  },
  {
    name: "Business Templates",
    category: "Knowledge",
    description: "Business and marketing templates",
    capabilities: ["Pitch decks", "Business plans", "Marketing copy", "Email templates"],
    intelligenceType: "crystallized",
    available: true
  },
];

const categoryIcons = {
  Development: Code,
  Design: Palette,
  Content: BookOpen,
  Creative: Sparkles,
  Business: Zap,
  Knowledge: Brain,
};

const intelligenceColors = {
  fluid: "bg-primary/10 text-primary border-primary/20",
  crystallized: "bg-accent/10 text-accent border-accent/20",
  hybrid: "bg-secondary/10 text-secondary-foreground border-secondary/20",
};

const intelligenceLabels = {
  fluid: "Fluid Intelligence - Creative Problem Solving",
  crystallized: "Crystallized Intelligence - Knowledge & Experience",
  hybrid: "Hybrid - Combined Capabilities",
};

export function AIToolsDirectory() {
  const fluidTools = aiTools.filter(t => t.intelligenceType === "fluid");
  const crystallizedTools = aiTools.filter(t => t.intelligenceType === "crystallized");
  const hybridTools = aiTools.filter(t => t.intelligenceType === "hybrid");

  const renderTools = (tools: AITool[], title: string, description: string) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-2xl font-bold text-foreground">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => {
          const Icon = categoryIcons[tool.category as keyof typeof categoryIcons] || Brain;
          return (
            <Card key={tool.name} className="border-border hover:border-primary/50 transition-all duration-300">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <Icon className="h-8 w-8 text-primary mb-2" />
                  {tool.available && (
                    <Badge variant="secondary" className="text-xs">
                      Available
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-lg">{tool.name}</CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Badge className={intelligenceColors[tool.intelligenceType]}>
                    {tool.category}
                  </Badge>
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">Capabilities:</p>
                    <div className="flex flex-wrap gap-1">
                      {tool.capabilities.map((cap) => (
                        <Badge key={cap} variant="outline" className="text-xs">
                          {cap}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-bold text-foreground">
          Unified AI Intelligence Platform
        </h2>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Combining fluid intelligence for creative problem-solving and crystallized intelligence 
          for knowledge-based tasks in one powerful platform
        </p>
      </div>

      {renderTools(
        fluidTools,
        "🌊 Fluid Intelligence",
        "Creative problem-solving, adaptive thinking, and novel solution generation"
      )}

      {renderTools(
        hybridTools,
        "⚡ Hybrid Intelligence",
        "Combined creative and knowledge-based capabilities for complex tasks"
      )}

      {renderTools(
        crystallizedTools,
        "💎 Crystallized Intelligence",
        "Accumulated knowledge, templates, and proven methodologies"
      )}
    </div>
  );
}

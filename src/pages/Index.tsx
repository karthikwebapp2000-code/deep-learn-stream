import { Hero } from "@/components/Hero";
import { ChatInterface } from "@/components/ChatInterface";
import { ImageGenerator } from "@/components/ImageGenerator";
import { ImageEditor } from "@/components/ImageEditor";
import { AIToolsDirectory } from "@/components/AIToolsDirectory";
import { UnifiedAIInterface } from "@/components/UnifiedAIInterface";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <Tabs defaultValue="unified" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="unified">Unified AI</TabsTrigger>
            <TabsTrigger value="tools">AI Tools</TabsTrigger>
            <TabsTrigger value="chat">Chat</TabsTrigger>
            <TabsTrigger value="generate">Generate</TabsTrigger>
            <TabsTrigger value="edit">Edit</TabsTrigger>
          </TabsList>
          
          <TabsContent value="unified">
            <UnifiedAIInterface />
          </TabsContent>

          <TabsContent value="tools">
            <AIToolsDirectory />
          </TabsContent>
          
          <TabsContent value="chat">
            <ChatInterface />
          </TabsContent>
          
          <TabsContent value="generate">
            <div className="max-w-3xl mx-auto">
              <ImageGenerator />
            </div>
          </TabsContent>
          
          <TabsContent value="edit">
            <div className="max-w-5xl mx-auto">
              <ImageEditor />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;

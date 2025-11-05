import { Hero } from "@/components/Hero";
import { ChatInterface } from "@/components/ChatInterface";
import { ImageGenerator } from "@/components/ImageGenerator";
import { ImageEditor } from "@/components/ImageEditor";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <div className="max-w-7xl mx-auto px-4 pb-20">
        <Tabs defaultValue="chat" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="chat">AI Chat</TabsTrigger>
            <TabsTrigger value="generate">Generate Images</TabsTrigger>
            <TabsTrigger value="edit">Edit Images</TabsTrigger>
          </TabsList>
          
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

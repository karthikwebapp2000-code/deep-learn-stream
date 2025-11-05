import { Hero } from "@/components/Hero";
import { ChatInterface } from "@/components/ChatInterface";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Hero />
      <div className="max-w-5xl mx-auto px-4 pb-20">
        <ChatInterface />
      </div>
    </div>
  );
};

export default Index;

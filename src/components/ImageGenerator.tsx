import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Wand2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ImageGenerator() {
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const generateImage = async () => {
    if (!prompt.trim()) {
      toast({ title: "Error", description: "Please enter a prompt", variant: "destructive" });
      return;
    }
    setIsGenerating(true);
    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to generate image");
      if (data?.imageUrl) {
        setGeneratedImage(data.imageUrl);
        toast({ title: "Success", description: "Image generated successfully!" });
      }
    } catch (error) {
      toast({ title: "Error", description: error instanceof Error ? error.message : "Failed to generate image", variant: "destructive" });
    } finally { setIsGenerating(false); }
  };

  const downloadImage = () => {
    if (!generatedImage) return;
    const link = document.createElement("a");
    link.href = generatedImage;
    link.download = "generated-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader><CardTitle className="flex items-center gap-2"><Wand2 className="h-5 w-5 text-primary" />AI Image Generator</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <Textarea placeholder="Describe the image you want to generate..." value={prompt} onChange={(e) => setPrompt(e.target.value)} className="min-h-[100px] bg-background" />
        <Button onClick={generateImage} disabled={isGenerating || !prompt.trim()} className="w-full">{isGenerating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating...</> : <><Wand2 className="mr-2 h-4 w-4" />Generate Image</>}</Button>
        {generatedImage && <div className="space-y-4"><div className="relative overflow-hidden rounded-lg border border-border"><img src={generatedImage} alt="Generated" className="h-auto w-full" /></div><Button onClick={downloadImage} variant="secondary" className="w-full"><Download className="mr-2 h-4 w-4" />Download Image</Button></div>}
      </CardContent>
    </Card>
  );
}

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Upload, Edit3, Download, Scissors } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { removeBackground, loadImage } from "@/utils/backgroundRemoval";

export function ImageEditor() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isRemovingBg, setIsRemovingBg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Error",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setOriginalImage(result);
      setEditedImage(null);
    };
    reader.readAsDataURL(file);
  };

  const editImage = async () => {
    if (!originalImage || !editPrompt.trim()) {
      toast({
        title: "Error",
        description: "Please upload an image and enter edit instructions",
        variant: "destructive",
      });
      return;
    }

    setIsEditing(true);
    try {
      const { data, error } = await supabase.functions.invoke("edit-image", {
        body: { 
          prompt: editPrompt.trim(),
          imageUrl: originalImage
        },
      });

      if (error) throw error;

      if (data?.imageUrl) {
        setEditedImage(data.imageUrl);
        toast({
          title: "Success",
          description: "Image edited successfully!",
        });
      }
    } catch (error) {
      console.error("Edit error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to edit image",
        variant: "destructive",
      });
    } finally {
      setIsEditing(false);
    }
  };

  const removeBg = async () => {
    if (!originalImage) {
      toast({
        title: "Error",
        description: "Please upload an image first",
        variant: "destructive",
      });
      return;
    }

    setIsRemovingBg(true);
    try {
      const response = await fetch(originalImage);
      const blob = await response.blob();
      const img = await loadImage(blob);
      const resultBlob = await removeBackground(img);
      const resultUrl = URL.createObjectURL(resultBlob);
      
      setEditedImage(resultUrl);
      toast({
        title: "Success",
        description: "Background removed successfully!",
      });
    } catch (error) {
      console.error("Background removal error:", error);
      toast({
        title: "Error",
        description: "Failed to remove background. Make sure your browser supports WebGPU.",
        variant: "destructive",
      });
    } finally {
      setIsRemovingBg(false);
    }
  };

  const downloadImage = (imageUrl: string) => {
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = "edited-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Edit3 className="h-5 w-5 text-primary" />
          AI Image Editor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        
        <Button
          onClick={() => fileInputRef.current?.click()}
          variant="secondary"
          className="w-full"
        >
          <Upload className="mr-2 h-4 w-4" />
          Upload Image
        </Button>

        {originalImage && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">Original</p>
                <div className="relative rounded-lg overflow-hidden border border-border">
                  <img src={originalImage} alt="Original" className="w-full h-auto" />
                </div>
              </div>

              {editedImage && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Edited</p>
                  <div className="relative rounded-lg overflow-hidden border border-border">
                    <img src={editedImage} alt="Edited" className="w-full h-auto" />
                  </div>
                  <Button
                    onClick={() => downloadImage(editedImage)}
                    variant="secondary"
                    className="w-full"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>
              )}
            </div>

            <Textarea
              placeholder="Describe how you want to edit the image..."
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              className="min-h-[80px] bg-background"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Button
                onClick={editImage}
                disabled={isEditing || !editPrompt.trim()}
              >
                {isEditing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Editing...
                  </>
                ) : (
                  <>
                    <Edit3 className="mr-2 h-4 w-4" />
                    Edit with AI
                  </>
                )}
              </Button>

              <Button
                onClick={removeBg}
                disabled={isRemovingBg}
                variant="secondary"
              >
                {isRemovingBg ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Scissors className="mr-2 h-4 w-4" />
                    Remove Background
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

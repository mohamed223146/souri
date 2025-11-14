import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowRight, Image as ImageIcon } from "lucide-react";

export default function CreatePost() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [communityId, setCommunityId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: communities } = trpc.communities.list.useQuery({ limit: 100 });
  const createPostMutation = trpc.posts.create.useMutation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/auth");
    }
  }, [isAuthenticated, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("الرجاء إدخال عنوان المنشور");
      return;
    }

    if (!communityId) {
      toast.error("الرجاء اختيار مجتمع");
      return;
    }

    setIsSubmitting(true);
    try {
      await createPostMutation.mutateAsync({
        title: title.trim(),
        content: content.trim() || undefined,
        image: image.trim() || undefined,
        communityId,
      });
      toast.success("تم نشر المنشور بنجاح!");
      setLocation("/");
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ أثناء نشر المنشور");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-b from-primary/5 to-transparent border-b border-border/50 backdrop-blur-sm">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 sm:gap-3 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => setLocation("/")}
          >
            <img src="/eagle-logo.jpg" alt="Souri Logo" className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg" />
            <div className="hidden sm:block">
              <h1 className="text-xl sm:text-2xl font-bold text-primary">سوري</h1>
              <p className="text-xs text-muted-foreground hidden sm:block">منصة المحتوى السوري</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="max-w-2xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-4 sm:mb-6 text-muted-foreground hover:text-primary text-xs sm:text-sm"
          >
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة
          </Button>

          <Card className="border-primary/20">
            <CardHeader className="border-b border-border/30 pb-3 sm:pb-4">
              <CardTitle className="text-2xl sm:text-3xl text-primary">إنشاء منشور جديد</CardTitle>
              <p className="text-muted-foreground mt-2 text-xs sm:text-sm">شارك أفكارك ومحتواك مع المجتمع</p>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">اختر المجتمع</label>
                  <select
                    value={communityId || ""}
                    onChange={(e) => setCommunityId(e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full px-3 sm:px-4 py-2 rounded-lg border border-primary/20 focus:border-primary bg-background text-foreground text-xs sm:text-sm focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background transition-all"
                  >
                    <option value="">-- اختر مجتمع --</option>
                    {communities?.map((community) => (
                      <option key={community.id} value={community.id}>
                        {community.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">العنوان</label>
                  <Input
                    placeholder="عنوان المنشور"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={300}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{title.length}/300</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">المحتوى (اختياري)</label>
                  <Textarea
                    placeholder="اكتب محتوى المنشور هنا..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    rows={5}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">رابط الصورة (اختياري)</label>
                  <Input
                    placeholder="https://example.com/image.jpg"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                    <ImageIcon className="h-3 w-3" />
                    أضف رابط صورة لتحسين المنشور
                  </p>
                </div>

                {image && (
                  <div className="rounded-lg overflow-hidden border border-border/50">
                    <img 
                      src={image} 
                      alt="Preview" 
                      className="w-full max-h-96 object-cover"
                      onError={() => setImage("")}
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !title.trim() || !communityId}
                    className="flex-1 bg-primary hover:bg-primary/90 text-xs sm:text-sm"
                  >
                    {isSubmitting ? "جاري النشر..." : "نشر المنشور"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="flex-1 border-primary/30 hover:bg-primary/5 text-xs sm:text-sm"
                  >
                    إلغاء
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

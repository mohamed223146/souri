import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CreatePost() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedCommunity, setSelectedCommunity] = useState("");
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

    if (!selectedCommunity) {
      toast.error("الرجاء اختيار مجتمع");
      return;
    }

    setIsSubmitting(true);
    try {
      await createPostMutation.mutateAsync({
        title: title.trim(),
        content: content.trim() || undefined,
        communityId: parseInt(selectedCommunity),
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
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-2xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle>إنشاء منشور جديد</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">المجتمع</label>
                <Select value={selectedCommunity} onValueChange={setSelectedCommunity}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر مجتمع" />
                  </SelectTrigger>
                  <SelectContent>
                    {communities?.map((community) => (
                      <SelectItem key={community.id} value={community.id.toString()}>
                        {community.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">العنوان</label>
                <Input
                  placeholder="أدخل عنوان المنشور"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={300}
                />
                <p className="text-xs text-muted-foreground mt-1">{title.length}/300</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">المحتوى</label>
                <Textarea
                  placeholder="أدخل محتوى المنشور (اختياري)"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={6}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !title.trim() || !selectedCommunity}
                  className="flex-1"
                >
                  {isSubmitting ? "جاري النشر..." : "نشر"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/")}
                  className="flex-1"
                >
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

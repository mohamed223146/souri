import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CreateCommunity() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createCommunityMutation = trpc.communities.create.useMutation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/auth");
    }
  }, [isAuthenticated, setLocation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("الرجاء إدخال اسم المجتمع");
      return;
    }

    if (!displayName.trim()) {
      toast.error("الرجاء إدخال اسم العرض");
      return;
    }

    setIsSubmitting(true);
    try {
      await createCommunityMutation.mutateAsync({
        name: name.trim().toLowerCase().replace(/\s+/g, "-"),
        displayName: displayName.trim(),
        description: description.trim() || undefined,
      });
      toast.success("تم إنشاء المجتمع بنجاح!");
      setLocation("/communities");
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ أثناء إنشاء المجتمع");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-2xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle>إنشاء مجتمع جديد</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">اسم المجتمع</label>
                <Input
                  placeholder="مثال: السياسة السورية"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  سيصبح: r/{name.trim().toLowerCase().replace(/\s+/g, "-")}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">اسم العرض</label>
                <Input
                  placeholder="اسم المجتمع الذي سيظهر للمستخدمين"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">الوصف</label>
                <Textarea
                  placeholder="وصف المجتمع (اختياري)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || !name.trim() || !displayName.trim()}
                  className="flex-1"
                >
                  {isSubmitting ? "جاري الإنشاء..." : "إنشاء مجتمع"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation("/communities")}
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

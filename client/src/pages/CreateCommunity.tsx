import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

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
            onClick={() => setLocation("/communities")}
            className="mb-4 sm:mb-6 text-muted-foreground hover:text-primary text-xs sm:text-sm"
          >
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة إلى المجتمعات
          </Button>

          <Card className="border-primary/20">
            <CardHeader className="border-b border-border/30 pb-3 sm:pb-4">
              <CardTitle className="text-2xl sm:text-3xl text-primary">إنشاء مجتمع جديد</CardTitle>
              <p className="text-muted-foreground mt-2 text-xs sm:text-sm">أنشئ مجتمعك الخاص وشارك المحتوى مع الآخرين</p>
            </CardHeader>
            <CardContent className="pt-4 sm:pt-6">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">اسم المجتمع</label>
                  <Input
                    placeholder="مثال: السياسة السورية"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={100}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    سيصبح: <span className="text-primary font-semibold">r/{name.trim().toLowerCase().replace(/\s+/g, "-") || "اسم-المجتمع"}</span>
                  </p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">اسم العرض</label>
                  <Input
                    placeholder="اسم المجتمع الذي سيظهر للمستخدمين"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    maxLength={100}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold mb-2 text-foreground">الوصف</label>
                  <Textarea
                    placeholder="وصف المجتمع وأهدافه (اختياري)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-4">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !name.trim() || !displayName.trim()}
                    className="flex-1 bg-primary hover:bg-primary/90 text-xs sm:text-sm"
                  >
                    {isSubmitting ? "جاري الإنشاء..." : "إنشاء المجتمع"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setLocation("/communities")}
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

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { useEffect } from "react";
import { useLocation } from "wouter";

export default function Auth() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation("/");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2 text-center">
          <CardTitle className="text-3xl font-bold">سوري</CardTitle>
          <CardDescription>منصة المحتوى السوري</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-sm text-muted-foreground mb-6">
            انضم إلى مجتمع سوري ومشارك محتواك مع الآخرين
          </p>
          <Button
            onClick={() => {
              window.location.href = getLoginUrl();
            }}
            className="w-full h-10 text-base"
            size="lg"
          >
            تسجيل الدخول / التسجيل
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            بتسجيلك، فإنك توافق على شروط الخدمة
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

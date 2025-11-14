import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Plus, Users } from "lucide-react";

export default function Communities() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: communities, isLoading } = trpc.communities.list.useQuery({ limit: 100 });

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
          {isAuthenticated && (
            <Button 
              onClick={() => setLocation("/create-community")} 
              className="gap-1 sm:gap-2 bg-primary hover:bg-primary/90 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">إنشاء مجتمع</span>
              <span className="sm:hidden">جديد</span>
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-primary mb-2">المجتمعات</h1>
          <p className="text-muted-foreground text-xs sm:text-base">استكشف جميع المجتمعات المتاحة والانضم إليها</p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2 text-xs sm:text-sm">جاري التحميل...</p>
          </div>
        ) : communities && communities.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {communities.map((community) => (
              <Card
                key={community.id}
                className="hover:shadow-lg transition-all border-border/50 hover:border-primary/30 cursor-pointer group"
                onClick={() => setLocation(`/community/${community.id}`)}
              >
                <CardHeader className="pb-2 sm:pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base sm:text-lg group-hover:text-primary transition-colors line-clamp-1">
                        {community.displayName}
                      </CardTitle>
                      <p className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-1">r/{community.name}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  {community.description && (
                    <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                      {community.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t border-border/30">
                    <Users className="h-4 w-4 text-primary flex-shrink-0" />
                    <span>{community.memberCount} عضو</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12 border-primary/20">
            <p className="text-muted-foreground mb-4 text-xs sm:text-sm">لا توجد مجتمعات حتى الآن</p>
            {isAuthenticated && (
              <Button 
                onClick={() => setLocation("/create-community")} 
                className="bg-primary hover:bg-primary/90 text-xs sm:text-sm"
              >
                إنشاء أول مجتمع
              </Button>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}

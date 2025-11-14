import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Plus } from "lucide-react";

export default function Communities() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const { data: communities, isLoading } = trpc.communities.list.useQuery({ limit: 100 });

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">المجتمعات</h1>
            <p className="text-muted-foreground mt-1">استكشف جميع المجتمعات المتاحة</p>
          </div>
          {isAuthenticated && (
            <Button onClick={() => setLocation("/create-community")}>
              <Plus className="h-4 w-4 ml-2" />
              إنشاء مجتمع
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">جاري التحميل...</p>
          </div>
        ) : communities && communities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {communities.map((community) => (
              <Card
                key={community.id}
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setLocation(`/community/${community.id}`)}
              >
                <CardHeader>
                  <CardTitle className="text-lg">{community.displayName}</CardTitle>
                  <p className="text-sm text-muted-foreground">r/{community.name}</p>
                </CardHeader>
                <CardContent>
                  {community.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {community.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    {community.memberCount} عضو
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="text-center py-12">
            <p className="text-muted-foreground mb-4">لا توجد مجتمعات حتى الآن</p>
            {isAuthenticated && (
              <Button onClick={() => setLocation("/create-community")}>
                إنشاء أول مجتمع
              </Button>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}

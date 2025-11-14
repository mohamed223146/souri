import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(0);

  const { data: posts, isLoading } = trpc.posts.list.useQuery({
    limit: 20,
    offset: page * 20,
  });

  const upvoteMutation = trpc.votes.upvotePost.useMutation();
  const downvoteMutation = trpc.votes.downvotePost.useMutation();

  const handleUpvote = async (postId: number) => {
    if (!isAuthenticated) {
      setLocation("/auth");
      return;
    }
    try {
      await upvoteMutation.mutateAsync(postId);
    } catch (error) {
      toast.error("حدث خطأ في التصويت");
    }
  };

  const handleDownvote = async (postId: number) => {
    if (!isAuthenticated) {
      setLocation("/auth");
      return;
    }
    try {
      await downvoteMutation.mutateAsync(postId);
    } catch (error) {
      toast.error("حدث خطأ في التصويت");
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-primary">سوري</h1>
            <p className="text-sm text-muted-foreground">منصة المحتوى السوري</p>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Button onClick={() => setLocation("/create")} className="gap-2">
                  إنشاء منشور
                </Button>
                <Button variant="outline" onClick={() => setLocation("/profile")}>
                  {user?.name || "حسابي"}
                </Button>
              </>
            ) : (
              <Button onClick={() => setLocation("/auth")}>تسجيل الدخول</Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">جاري التحميل...</p>
            </div>
          ) : posts && posts.length > 0 ? (
            <>
              {posts.map((post) => (
                <Card key={post.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <Avatar className="h-10 w-10 mt-1">
                          <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">مستخدم</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(post.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div
                      onClick={() => setLocation(`/post/${post.id}`)}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <h2 className="text-lg font-bold mb-2">{post.title}</h2>
                      {post.content && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {post.content}
                        </p>
                      )}
                      {post.image && (
                        <img
                          src={post.image}
                          alt="Post"
                          className="rounded-lg mt-3 max-h-96 w-full object-cover"
                        />
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-2 border-t border-border">
                      <button
                        onClick={() => handleUpvote(post.id)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                      >
                        <ThumbsUp className="h-4 w-4" />
                        <span>{post.upvotes}</span>
                      </button>
                      <button
                        onClick={() => handleDownvote(post.id)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <ThumbsDown className="h-4 w-4" />
                        <span>{post.downvotes}</span>
                      </button>
                      <button
                        onClick={() => setLocation(`/post/${post.id}`)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{post.commentCount}</span>
                      </button>
                      <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                        <Share2 className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Pagination */}
              <div className="flex justify-between gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  السابق
                </Button>
                <span className="flex items-center text-sm text-muted-foreground">
                  الصفحة {page + 1}
                </span>
                <Button
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={posts.length < 20}
                >
                  التالي
                </Button>
              </div>
            </>
          ) : (
            <Card className="text-center py-12">
              <p className="text-muted-foreground mb-4">لا توجد منشورات حتى الآن</p>
              {isAuthenticated && (
                <Button onClick={() => setLocation("/create")}>إنشاء أول منشور</Button>
              )}
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

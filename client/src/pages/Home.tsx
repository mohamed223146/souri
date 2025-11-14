import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, Share2, Plus } from "lucide-react";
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
      <header className="sticky top-0 z-50 bg-gradient-to-b from-primary/5 to-transparent border-b border-border/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setLocation("/")}>
              <img src="/eagle-logo.jpg" alt="Souri Logo" className="h-10 w-10 rounded-lg" />
              <div>
                <h1 className="text-2xl font-bold text-primary">سوري</h1>
                <p className="text-xs text-muted-foreground">منصة المحتوى السوري</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center gap-2 mr-6">
              <Button variant="ghost" onClick={() => setLocation("/")} className="text-primary font-semibold">
                الرئيسية
              </Button>
              <Button variant="ghost" onClick={() => setLocation("/communities")} className="text-muted-foreground hover:text-primary">
                المجتمعات
              </Button>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Button onClick={() => setLocation("/create")} className="gap-2 bg-primary hover:bg-primary/90">
                  <Plus className="h-4 w-4" />
                  إنشاء منشور
                </Button>
                <Button variant="outline" onClick={() => setLocation("/profile")} className="hidden sm:flex">
                  {user?.name || "حسابي"}
                </Button>
              </>
            ) : (
              <Button onClick={() => setLocation("/auth")} className="bg-primary hover:bg-primary/90">
                تسجيل الدخول
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Create Post Card */}
          {isAuthenticated && (
            <Card className="border-primary/20 hover:border-primary/40 transition-colors">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <button
                    onClick={() => setLocation("/create")}
                    className="flex-1 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground text-right transition-colors"
                  >
                    ما الذي تود أن تشاركه؟
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Posts */}
          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">جاري التحميل...</p>
            </div>
          ) : posts && posts.length > 0 ? (
            <>
              {posts.map((post) => (
                <Card key={post.id} className="hover:shadow-lg transition-shadow border-border/50 hover:border-primary/30">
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
                      <h2 className="text-lg font-bold mb-2 text-foreground">{post.title}</h2>
                      {post.content && (
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {post.content}
                        </p>
                      )}
                      {post.image && (
                        <img
                          src={post.image}
                          alt="Post"
                          className="rounded-lg mt-3 max-h-96 w-full object-cover border border-border/50"
                        />
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4 pt-2 border-t border-border/30">
                      <button
                        onClick={() => handleUpvote(post.id)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors group"
                      >
                        <ThumbsUp className="h-4 w-4 group-hover:fill-current" />
                        <span>{post.upvotes}</span>
                      </button>
                      <button
                        onClick={() => handleDownvote(post.id)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors group"
                      >
                        <ThumbsDown className="h-4 w-4 group-hover:fill-current" />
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
                  className="flex-1"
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
                  className="flex-1"
                >
                  التالي
                </Button>
              </div>
            </>
          ) : (
            <Card className="text-center py-12 border-primary/20">
              <p className="text-muted-foreground mb-4">لا توجد منشورات حتى الآن</p>
              {isAuthenticated && (
                <Button onClick={() => setLocation("/create")} className="bg-primary hover:bg-primary/90">
                  إنشاء أول منشور
                </Button>
              )}
              {!isAuthenticated && (
                <Button onClick={() => setLocation("/auth")} className="bg-primary hover:bg-primary/90">
                  سجل الدخول لإنشاء منشور
                </Button>
              )}
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <aside className="hidden lg:block fixed right-4 top-24 w-64">
          <Card className="border-primary/20 sticky top-24">
            <CardHeader>
              <h3 className="font-bold text-primary">المجتمعات</h3>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => setLocation("/communities")}
                variant="outline"
                className="w-full border-primary/30 hover:bg-primary/5"
              >
                <Plus className="h-4 w-4 ml-2" />
                استكشف المجتمعات
              </Button>
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  );
}

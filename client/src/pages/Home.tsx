import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, Share2, Plus, Menu } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-4 flex-1">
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
            <nav className="hidden md:flex items-center gap-2 mr-4 lg:mr-6">
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/")} 
                className="text-primary font-semibold text-sm lg:text-base"
              >
                الرئيسية
              </Button>
              <Button 
                variant="ghost" 
                onClick={() => setLocation("/communities")} 
                className="text-muted-foreground hover:text-primary text-sm lg:text-base"
              >
                المجتمعات
              </Button>
            </nav>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <>
                <Button 
                  onClick={() => setLocation("/create-community")} 
                  variant="outline"
                  className="gap-1 sm:gap-2 border-primary/30 hover:bg-primary/5 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">مجتمع</span>
                </Button>
                <Button 
                  onClick={() => setLocation("/create")} 
                  className="gap-1 sm:gap-2 bg-primary hover:bg-primary/90 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">إنشاء منشور</span>
                  <span className="sm:hidden">نشر</span>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setLocation("/profile")} 
                  className="hidden sm:flex text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
                >
                  {user?.name ? user.name.split(' ')[0] : "حسابي"}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => setLocation("/auth")} 
                className="bg-primary hover:bg-primary/90 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2"
              >
                دخول
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Posts Column */}
          <div className="lg:col-span-2 space-y-4">
            {/* Create Post Card */}
            {isAuthenticated && (
              <Card className="border-primary/20 hover:border-primary/40 transition-colors">
                <CardContent className="pt-4 sm:pt-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Avatar className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                    <button
                      onClick={() => setLocation("/create")}
                      className="flex-1 px-3 sm:px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-muted-foreground text-right text-xs sm:text-sm transition-colors"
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
                <p className="text-muted-foreground mt-2 text-sm">جاري التحميل...</p>
              </div>
            ) : posts && posts.length > 0 ? (
              <>
                {posts.map((post) => (
                  <Card 
                    key={post.id} 
                    className="hover:shadow-lg transition-shadow border-border/50 hover:border-primary/30"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-2 sm:gap-3 flex-1 min-w-0">
                          <Avatar className="h-8 w-8 sm:h-10 sm:w-10 mt-1 flex-shrink-0">
                            <AvatarFallback>U</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs sm:text-sm">مستخدم</p>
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
                        <h2 className="text-base sm:text-lg font-bold mb-2 text-foreground line-clamp-2">
                          {post.title}
                        </h2>
                        {post.content && (
                          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3">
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
                      <div className="flex items-center gap-2 sm:gap-4 pt-2 border-t border-border/30 overflow-x-auto">
                        <button
                          onClick={() => handleUpvote(post.id)}
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors group flex-shrink-0"
                        >
                          <ThumbsUp className="h-4 w-4 group-hover:fill-current" />
                          <span className="hidden sm:inline">{post.upvotes}</span>
                        </button>
                        <button
                          onClick={() => handleDownvote(post.id)}
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors group flex-shrink-0"
                        >
                          <ThumbsDown className="h-4 w-4 group-hover:fill-current" />
                          <span className="hidden sm:inline">{post.downvotes}</span>
                        </button>
                        <button
                          onClick={() => setLocation(`/post/${post.id}`)}
                          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors flex-shrink-0"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span className="hidden sm:inline">{post.commentCount}</span>
                        </button>
                        <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors flex-shrink-0">
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {/* Pagination */}
                <div className="flex flex-col sm:flex-row justify-between gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setPage(Math.max(0, page - 1))}
                    disabled={page === 0}
                    className="flex-1 text-xs sm:text-sm"
                  >
                    السابق
                  </Button>
                  <span className="flex items-center justify-center text-xs sm:text-sm text-muted-foreground px-2">
                    الصفحة {page + 1}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage(page + 1)}
                    disabled={posts.length < 20}
                    className="flex-1 text-xs sm:text-sm"
                  >
                    التالي
                  </Button>
                </div>
              </>
            ) : (
              <Card className="text-center py-12 border-primary/20">
                <p className="text-muted-foreground mb-4 text-sm">لا توجد منشورات حتى الآن</p>
                {isAuthenticated && (
                  <Button onClick={() => setLocation("/create")} className="bg-primary hover:bg-primary/90 text-xs sm:text-sm">
                    إنشاء أول منشور
                  </Button>
                )}
                {!isAuthenticated && (
                  <Button onClick={() => setLocation("/auth")} className="bg-primary hover:bg-primary/90 text-xs sm:text-sm">
                    سجل الدخول لإنشاء منشور
                  </Button>
                )}
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <aside className="hidden lg:block">
            <Card className="border-primary/20 sticky top-24">
              <CardHeader>
                <h3 className="font-bold text-primary text-sm sm:text-base">المجتمعات</h3>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => setLocation("/communities")}
                  variant="outline"
                  className="w-full border-primary/30 hover:bg-primary/5 text-xs sm:text-sm"
                >
                  <Plus className="h-4 w-4 ml-2" />
                  استكشف المجتمعات
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}

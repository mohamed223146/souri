import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CommunityDetail() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/community/:id");
  const [page, setPage] = useState(0);

  const communityId = params?.id ? parseInt(params.id) : null;

  const { data: community, isLoading: communityLoading } = trpc.communities.getById.useQuery(
    communityId || 0,
    { enabled: !!communityId }
  );

  const { data: posts, isLoading: postsLoading } = trpc.posts.list.useQuery(
    { limit: 20, offset: page * 20 },
    { enabled: !!communityId }
  );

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

  if (!match) return null;

  if (communityLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container max-w-2xl mx-auto px-4">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!community) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container max-w-2xl mx-auto px-4">
          <Button variant="outline" onClick={() => setLocation("/communities")} className="mb-4">
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة
          </Button>
          <Card className="text-center py-12">
            <p className="text-muted-foreground">المجتمع غير موجود</p>
          </Card>
        </div>
      </div>
    );
  }

  const communityPosts = posts?.filter((p) => p.communityId === community.id) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Community Header */}
      <div className="bg-gradient-to-r from-primary/20 to-primary/10 border-b border-border">
        <div className="container max-w-2xl mx-auto px-4 py-8">
          <Button variant="outline" onClick={() => setLocation("/communities")} className="mb-4">
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة
          </Button>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">{community.displayName}</h1>
              <p className="text-muted-foreground">r/{community.name}</p>
              {community.description && (
                <p className="text-sm text-muted-foreground mt-2">{community.description}</p>
              )}
              <p className="text-sm text-muted-foreground mt-2">{community.memberCount} عضو</p>
            </div>
            {isAuthenticated && (
              <Button onClick={() => setLocation("/create")} className="gap-2">
                نشر في المجتمع
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Posts */}
      <main className="container max-w-2xl mx-auto px-4 py-8">
        <div className="space-y-4">
          {postsLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">جاري التحميل...</p>
            </div>
          ) : communityPosts.length > 0 ? (
            <>
              {communityPosts.map((post) => (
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
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          ) : (
            <Card className="text-center py-12">
              <p className="text-muted-foreground mb-4">لا توجد منشورات في هذا المجتمع حتى الآن</p>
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

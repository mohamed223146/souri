import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function PostDetail() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/post/:id");
  const [commentText, setCommentText] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const postId = params?.id ? parseInt(params.id) : null;

  const { data: post, isLoading: postLoading } = trpc.posts.getById.useQuery(
    postId || 0,
    { enabled: !!postId }
  );

  const { data: comments, refetch: refetchComments } = trpc.comments.getByPost.useQuery(
    postId || 0,
    { enabled: !!postId }
  );

  const upvoteMutation = trpc.votes.upvotePost.useMutation();
  const downvoteMutation = trpc.votes.downvotePost.useMutation();
  const createCommentMutation = trpc.comments.create.useMutation();

  const handleUpvote = async () => {
    if (!isAuthenticated || !postId) {
      setLocation("/auth");
      return;
    }
    try {
      await upvoteMutation.mutateAsync(postId);
    } catch (error) {
      toast.error("حدث خطأ في التصويت");
    }
  };

  const handleDownvote = async () => {
    if (!isAuthenticated || !postId) {
      setLocation("/auth");
      return;
    }
    try {
      await downvoteMutation.mutateAsync(postId);
    } catch (error) {
      toast.error("حدث خطأ في التصويت");
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      setLocation("/auth");
      return;
    }

    if (!commentText.trim() || !postId) {
      toast.error("الرجاء إدخال تعليق");
      return;
    }

    setIsSubmittingComment(true);
    try {
      await createCommentMutation.mutateAsync({
        content: commentText.trim(),
        postId,
      });
      setCommentText("");
      await refetchComments();
      toast.success("تم إضافة التعليق بنجاح!");
    } catch (error: any) {
      toast.error(error.message || "حدث خطأ أثناء إضافة التعليق");
    } finally {
      setIsSubmittingComment(false);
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
            onClick={() => setLocation("/")}
            className="mb-4 sm:mb-6 text-muted-foreground hover:text-primary text-xs sm:text-sm"
          >
            <ArrowRight className="h-4 w-4 ml-2" />
            العودة
          </Button>

          {postLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2 text-xs sm:text-sm">جاري التحميل...</p>
            </div>
          ) : !post ? (
            <Card className="text-center py-12 border-primary/20">
              <p className="text-muted-foreground text-xs sm:text-sm">المنشور غير موجود</p>
            </Card>
          ) : (
            <>
              {/* Post */}
              <Card className="mb-4 sm:mb-6 border-primary/20">
                <CardHeader className="pb-3 sm:pb-4">
                  <div className="flex items-start gap-2 sm:gap-3">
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
                </CardHeader>
                <CardContent className="space-y-3 sm:space-y-4">
                  <div>
                    <h1 className="text-xl sm:text-3xl font-bold mb-2 sm:mb-3 text-foreground">
                      {post.title}
                    </h1>
                    {post.content && (
                      <p className="text-xs sm:text-base text-muted-foreground whitespace-pre-wrap">
                        {post.content}
                      </p>
                    )}
                    {post.image && (
                      <img
                        src={post.image}
                        alt="Post"
                        className="rounded-lg mt-3 sm:mt-4 max-h-96 w-full object-cover border border-border/50"
                      />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 sm:gap-4 pt-2 sm:pt-3 border-t border-border/30 overflow-x-auto">
                    <button
                      onClick={handleUpvote}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors group flex-shrink-0"
                    >
                      <ThumbsUp className="h-4 w-4 group-hover:fill-current" />
                      <span className="hidden sm:inline">{post.upvotes}</span>
                    </button>
                    <button
                      onClick={handleDownvote}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors group flex-shrink-0"
                    >
                      <ThumbsDown className="h-4 w-4 group-hover:fill-current" />
                      <span className="hidden sm:inline">{post.downvotes}</span>
                    </button>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0">
                      <MessageCircle className="h-4 w-4" />
                      <span className="hidden sm:inline">{post.commentCount}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Comments Section */}
              <div className="space-y-3 sm:space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-primary">التعليقات</h2>

                {/* Add Comment Form */}
                {isAuthenticated && (
                  <Card className="mb-4 sm:mb-6 border-primary/20">
                    <CardContent className="pt-4 sm:pt-6">
                      <form onSubmit={handleSubmitComment} className="space-y-3 sm:space-y-4">
                        <Textarea
                          placeholder="أضف تعليقك..."
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          rows={3}
                          className="border-primary/20 focus:border-primary text-xs sm:text-sm"
                        />
                        <Button
                          type="submit"
                          disabled={isSubmittingComment || !commentText.trim()}
                          className="w-full bg-primary hover:bg-primary/90 text-xs sm:text-sm"
                        >
                          {isSubmittingComment ? "جاري الإضافة..." : "إضافة تعليق"}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}

                {/* Comments List */}
                {comments && comments.length > 0 ? (
                  <div className="space-y-2 sm:space-y-3">
                    {comments.map((comment) => (
                      <Card key={comment.id} className="border-border/50 hover:border-primary/30 transition-colors">
                        <CardHeader className="pb-2 sm:pb-3">
                          <div className="flex items-start gap-2 sm:gap-3">
                            <Avatar className="h-7 w-7 sm:h-8 sm:w-8 mt-1 flex-shrink-0">
                              <AvatarFallback>U</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-xs sm:text-sm">مستخدم</p>
                              <p className="text-xs text-muted-foreground">
                                {formatDate(comment.createdAt)}
                              </p>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          <p className="text-xs sm:text-sm whitespace-pre-wrap text-foreground">
                            {comment.content}
                          </p>
                          <div className="flex items-center gap-2 sm:gap-3 pt-2 overflow-x-auto">
                            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors flex-shrink-0">
                              <ThumbsUp className="h-3 w-3" />
                              <span className="hidden sm:inline">{comment.upvotes}</span>
                            </button>
                            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors flex-shrink-0">
                              <ThumbsDown className="h-3 w-3" />
                              <span className="hidden sm:inline">{comment.downvotes}</span>
                            </button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="text-center py-8 border-primary/20">
                    <p className="text-muted-foreground text-xs sm:text-sm">لا توجد تعليقات حتى الآن</p>
                  </Card>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useLocation, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { ThumbsUp, ThumbsDown, MessageCircle, ArrowLeft } from "lucide-react";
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

  if (postLoading) {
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

  if (!post) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container max-w-2xl mx-auto px-4">
          <Button variant="outline" onClick={() => setLocation("/")} className="mb-4">
            <ArrowLeft className="h-4 w-4 ml-2" />
            العودة
          </Button>
          <Card className="text-center py-12">
            <p className="text-muted-foreground">المنشور غير موجود</p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container max-w-2xl mx-auto px-4">
        <Button variant="outline" onClick={() => setLocation("/")} className="mb-4">
          <ArrowLeft className="h-4 w-4 ml-2" />
          العودة
        </Button>

        {/* Post */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <div className="flex items-start gap-3">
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
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <h1 className="text-2xl font-bold mb-2">{post.title}</h1>
              {post.content && (
                <p className="text-base text-muted-foreground whitespace-pre-wrap">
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
                onClick={handleUpvote}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              >
                <ThumbsUp className="h-4 w-4" />
                <span>{post.upvotes}</span>
              </button>
              <button
                onClick={handleDownvote}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
              >
                <ThumbsDown className="h-4 w-4" />
                <span>{post.downvotes}</span>
              </button>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageCircle className="h-4 w-4" />
                <span>{post.commentCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comments Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold">التعليقات</h2>

          {/* Add Comment Form */}
          {isAuthenticated && (
            <Card className="mb-6">
              <CardContent className="pt-6">
                <form onSubmit={handleSubmitComment} className="space-y-3">
                  <Textarea
                    placeholder="أضف تعليقك..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    rows={3}
                  />
                  <Button
                    type="submit"
                    disabled={isSubmittingComment || !commentText.trim()}
                    className="w-full"
                  >
                    {isSubmittingComment ? "جاري الإضافة..." : "إضافة تعليق"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Comments List */}
          {comments && comments.length > 0 ? (
            <div className="space-y-3">
              {comments.map((comment) => (
                <Card key={comment.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-8 w-8 mt-1">
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm">مستخدم</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(comment.createdAt)}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
                    <div className="flex items-center gap-3 pt-2">
                      <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors">
                        <ThumbsUp className="h-3 w-3" />
                        <span>{comment.upvotes}</span>
                      </button>
                      <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors">
                        <ThumbsDown className="h-3 w-3" />
                        <span>{comment.downvotes}</span>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="text-center py-8">
              <p className="text-muted-foreground">لا توجد تعليقات حتى الآن</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

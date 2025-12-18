import { usePosts, useCreatePost, useComments, useCreateComment } from "@/hooks/use-community";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";
import { MessageSquare, Heart, Send, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Community() {
  const { data: posts, isLoading } = usePosts();
  const { mutate: createPost, isPending: isPosting } = useCreatePost();
  const [newPostContent, setNewPostContent] = useState("");

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    createPost({ content: newPostContent }, {
      onSuccess: () => setNewPostContent("")
    });
  };

  if (isLoading) {
    return (
        <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-24 md:pb-0">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold font-display">Community Feed</h1>
        <p className="text-muted-foreground">Share your journey and support others</p>
      </div>

      {/* Create Post */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-border mb-8">
        <form onSubmit={handleSubmitPost}>
            <textarea
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your progress or ask for support..."
                className="w-full p-4 rounded-xl bg-slate-50 border-none resize-none focus:ring-2 focus:ring-primary/20 min-h-[100px]"
            />
            <div className="flex justify-end mt-4">
                <button
                    type="submit"
                    disabled={!newPostContent.trim() || isPosting}
                    className="bg-primary text-white px-6 py-2 rounded-full font-medium hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                    {isPosting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    Post
                </button>
            </div>
        </form>
      </div>

      {/* Feed */}
      <div className="space-y-6">
        <AnimatePresence>
            {posts?.map((post) => (
            <PostCard key={post.id} post={post} />
            ))}
        </AnimatePresence>
        
        {posts?.length === 0 && (
            <div className="text-center py-12 text-muted-foreground bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                <p>No posts yet. Be the first to share!</p>
            </div>
        )}
      </div>
    </div>
  );
}

function PostCard({ post }: { post: any }) {
  const [showComments, setShowComments] = useState(false);
  
  return (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-sm border border-border"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-emerald-400 flex items-center justify-center text-white font-bold text-sm">
          {post.author.username?.slice(0, 2).toUpperCase() || "AN"}
        </div>
        <div>
          <h4 className="font-semibold text-sm">{post.author.username || "Anonymous"}</h4>
          <p className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </p>
        </div>
      </div>

      <p className="text-slate-700 leading-relaxed mb-6">{post.content}</p>

      <div className="flex items-center gap-6 pt-4 border-t border-slate-100">
        <button className="flex items-center gap-2 text-muted-foreground hover:text-red-500 transition-colors text-sm">
          <Heart className="w-5 h-5" />
          <span>{post.likes || 0}</span>
        </button>
        <button 
            onClick={() => setShowComments(!showComments)}
            className={cn(
                "flex items-center gap-2 transition-colors text-sm",
                showComments ? "text-primary font-medium" : "text-muted-foreground hover:text-slate-900"
            )}
        >
          <MessageSquare className="w-5 h-5" />
          <span>Comments</span>
        </button>
      </div>

      {showComments && <CommentSection postId={post.id} />}
    </motion.div>
  );
}

function CommentSection({ postId }: { postId: number }) {
  const { data: comments, isLoading } = useComments(postId);
  const { mutate: addComment, isPending } = useCreateComment();
  const [content, setContent] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    addComment({ postId, content }, {
        onSuccess: () => setContent("")
    });
  };

  return (
    <div className="mt-6 bg-slate-50 rounded-xl p-4">
      <div className="space-y-4 mb-4">
        {isLoading ? (
            <div className="flex justify-center p-4">
                <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
        ) : comments?.length ? (
            comments.map((comment: any) => (
                <div key={comment.id} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex-shrink-0" />
                    <div className="bg-white p-3 rounded-xl rounded-tl-none shadow-sm text-sm border border-slate-100 flex-1">
                        <span className="font-semibold text-xs block mb-1">{comment.author.username}</span>
                        {comment.content}
                    </div>
                </div>
            ))
        ) : (
            <p className="text-center text-xs text-muted-foreground py-2">No comments yet.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 px-3 py-2 rounded-lg text-sm border-slate-200 focus:ring-1 focus:ring-primary focus:border-primary"
        />
        <button 
            type="submit" 
            disabled={!content.trim() || isPending}
            className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 text-primary disabled:opacity-50"
        >
            <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}

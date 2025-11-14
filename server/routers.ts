import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  posts: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
      .query(async ({ input }) => {
        return db.getPosts(input.limit, input.offset);
      }),

    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        const post = await db.getPostById(input);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        return post;
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(300),
        content: z.string().optional(),
        image: z.string().optional(),
        communityId: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        const community = await db.getCommunityById(input.communityId);
        if (!community) throw new TRPCError({ code: "NOT_FOUND", message: "Community not found" });

        return db.createPost({
          title: input.title,
          content: input.content,
          image: input.image,
          authorId: ctx.user.id,
          communityId: input.communityId,
        });
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().optional(),
        content: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const post = await db.getPostById(input.id);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        if (post.authorId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        await db.updatePost(input.id, {
          title: input.title,
          content: input.content,
        });
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        const post = await db.getPostById(input);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        if (post.authorId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        await db.deletePost(input);
      }),
  }),

  comments: router({
    getByPost: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return db.getCommentsByPost(input);
      }),

    create: protectedProcedure
      .input(z.object({
        content: z.string().min(1),
        postId: z.number(),
        parentCommentId: z.number().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const post = await db.getPostById(input.postId);
        if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });

        const comment = await db.createComment({
          content: input.content,
          authorId: ctx.user.id,
          postId: input.postId,
          parentCommentId: input.parentCommentId,
        });

        await db.updatePost(input.postId, {
          commentCount: post.commentCount + 1,
        });

        return comment;
      }),

    delete: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        const comment = await db.getCommentById(input);
        if (!comment) throw new TRPCError({ code: "NOT_FOUND" });
        if (comment.authorId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }

        await db.deleteComment(input);
      }),
  }),

  communities: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().default(20), offset: z.number().default(0) }))
      .query(async ({ input }) => {
        return db.getCommunities(input.limit, input.offset);
      }),

    getByName: publicProcedure
      .input(z.string())
      .query(async ({ input }) => {
        const community = await db.getCommunityByName(input);
        if (!community) throw new TRPCError({ code: "NOT_FOUND" });
        return community;
      }),

    getById: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        const community = await db.getCommunityById(input);
        if (!community) throw new TRPCError({ code: "NOT_FOUND" });
        return community;
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
        displayName: z.string().min(1).max(100),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getCommunityByName(input.name);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Community already exists" });

        return db.createCommunity({
          name: input.name,
          displayName: input.displayName,
          description: input.description,
          creatorId: ctx.user.id,
        });
      }),
  }),

  votes: router({
    upvotePost: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        const post = await db.getPostById(input);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });

        const existingVote = await db.getUserVoteOnPost(ctx.user.id, input);
        if (existingVote) {
          if (existingVote.voteType === "upvote") {
            await db.deleteVote(existingVote.id);
            await db.updatePost(input, { upvotes: Math.max(0, post.upvotes - 1) });
          } else {
            await db.updateVote(existingVote.id, "upvote");
            await db.updatePost(input, {
              upvotes: post.upvotes + 1,
              downvotes: Math.max(0, post.downvotes - 1),
            });
          }
        } else {
          await db.createVote({
            userId: ctx.user.id,
            postId: input,
            voteType: "upvote",
          });
          await db.updatePost(input, { upvotes: post.upvotes + 1 });
        }
      }),

    downvotePost: protectedProcedure
      .input(z.number())
      .mutation(async ({ input, ctx }) => {
        const post = await db.getPostById(input);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });

        const existingVote = await db.getUserVoteOnPost(ctx.user.id, input);
        if (existingVote) {
          if (existingVote.voteType === "downvote") {
            await db.deleteVote(existingVote.id);
            await db.updatePost(input, { downvotes: Math.max(0, post.downvotes - 1) });
          } else {
            await db.updateVote(existingVote.id, "downvote");
            await db.updatePost(input, {
              downvotes: post.downvotes + 1,
              upvotes: Math.max(0, post.upvotes - 1),
            });
          }
        } else {
          await db.createVote({
            userId: ctx.user.id,
            postId: input,
            voteType: "downvote",
          });
          await db.updatePost(input, { downvotes: post.downvotes + 1 });
        }
      }),
  }),

  invitations: router({
    create: protectedProcedure
      .input(z.object({
        communityId: z.number(),
        invitedEmail: z.string().email(),
      }))
      .mutation(async ({ input, ctx }) => {
        const community = await db.getCommunityById(input.communityId);
        if (!community) throw new TRPCError({ code: "NOT_FOUND", message: "Community not found" });

        return db.createInvitation({
          communityId: input.communityId,
          invitedEmail: input.invitedEmail,
          invitedBy: ctx.user.id,
          status: "pending",
        });
      }),

    getByCommunity: publicProcedure
      .input(z.number())
      .query(async ({ input }) => {
        return db.getInvitationsByCommunity(input);
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        invitationId: z.number(),
        status: z.enum(["accepted", "rejected"]),
      }))
      .mutation(async ({ input }) => {
        const invitation = await db.getInvitationById(input.invitationId);
        if (!invitation) throw new TRPCError({ code: "NOT_FOUND" });
        await db.updateInvitation(input.invitationId, input.status);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

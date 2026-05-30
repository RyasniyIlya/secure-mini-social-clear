import { useState, type FormEvent } from "react";
import type { CreatePostInput, PostType } from "../types";
import {
  cleanMultiLineText,
  cleanSingleLineText,
  isSafeImageUrl,
  parsePollOptions,
  SECURITY_LIMITS,
} from "../utils/validation";

type CreatePostFormProps = {
  onCreatePost: (input: CreatePostInput) => void;
};

const postTypeOptions: { value: PostType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "poll", label: "Poll" },
];

export function CreatePostForm({ onCreatePost }: CreatePostFormProps) {
  const [postType, setPostType] = useState<PostType>("text");

  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  function handlePostTypeChange(nextType: PostType) {
    setPostType(nextType);
    setFormError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    if (postType === "text") {
      const safeContent = cleanMultiLineText(
        content,
        SECURITY_LIMITS.postContentMax
      );

      if (!safeContent) {
        setFormError("Text post cannot be empty.");
        return;
      }

      onCreatePost({ type: "text", content: safeContent });
      setContent("");
      return;
    }

    if (postType === "image") {
      const safeImageUrl = imageUrl.trim();
      const safeCaption = cleanSingleLineText(
        caption,
        SECURITY_LIMITS.imageCaptionMax
      );

      if (!safeImageUrl) {
        setFormError("Image URL is required.");
        return;
      }

      if (!isSafeImageUrl(safeImageUrl)) {
        setFormError("Image URL must be a valid http or https URL.");
        return;
      }

      onCreatePost({
        type: "image",
        imageUrl: safeImageUrl,
        ...(safeCaption ? { caption: safeCaption } : {}),
      });

      setImageUrl("");
      setCaption("");
      return;
    }

    if (postType === "poll") {
      const safeQuestion = cleanSingleLineText(
        question,
        SECURITY_LIMITS.pollQuestionMax
      );
      const options = parsePollOptions(optionsText);

      if (!safeQuestion) {
        setFormError("Poll question is required.");
        return;
      }

      if (options.length < 2) {
        setFormError("Poll must have at least 2 options.");
        return;
      }

      onCreatePost({ type: "poll", question: safeQuestion, options });
      setQuestion("");
      setOptionsText("");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-3 sm:p-4"
    >
      <div className="mb-4">
        <p className="mb-3 text-sm font-medium text-slate-400">Create post</p>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
          {postTypeOptions.map((option) => {
            const isActive = postType === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handlePostTypeChange(option.value)}
                className={
                  isActive
                    ? "w-full rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-950 sm:w-auto sm:px-4"
                    : "w-full rounded-full border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800 sm:w-auto sm:px-4"
                }
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {postType === "text" && (
        <textarea
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            setFormError(null);
          }}
          placeholder="What are you thinking about?"
          rows={4}
          maxLength={SECURITY_LIMITS.postContentMax}
          className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
        />
      )}

      {postType === "image" && (
        <div className="space-y-3">
          <input
            value={imageUrl}
            onChange={(event) => {
              setImageUrl(event.target.value);
              setFormError(null);
            }}
            placeholder="Image URL"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />

          <input
            value={caption}
            onChange={(event) => {
              setCaption(event.target.value);
              setFormError(null);
            }}
            placeholder="Caption, optional"
            maxLength={SECURITY_LIMITS.imageCaptionMax}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />
        </div>
      )}

      {postType === "poll" && (
        <div className="space-y-3">
          <input
            value={question}
            onChange={(event) => {
              setQuestion(event.target.value);
              setFormError(null);
            }}
            placeholder="Poll question"
            maxLength={SECURITY_LIMITS.pollQuestionMax}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />

          <textarea
            value={optionsText}
            onChange={(event) => {
              setOptionsText(event.target.value);
              setFormError(null);
            }}
            placeholder={"Options, each from new line\nReact\nTypeScript\nNode.js"}
            rows={4}
            className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-slate-500"
          />
        </div>
      )}

      {formError && (
        <p className="mt-3 rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-2 text-sm text-red-300">
          {formError}
        </p>
      )}

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          className="w-full rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200 sm:w-auto"
        >
          Publish
        </button>
      </div>
    </form>
  );
}

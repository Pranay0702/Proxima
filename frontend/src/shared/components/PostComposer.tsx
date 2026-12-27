import { useRef, useState, type FormEvent, type RefObject } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { toast } from 'react-toastify';
import profile1 from '../../imgs/profile1.jpg';
import { createPost, errorMessage } from '../config/api';
import type { Post } from '../interfaces/register.interface';
import { IMAGE_TYPES, imageProblem, useImageUrl } from '../utils/image';

interface PostComposerProps {
  avatar?: string;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onPosted: (post: Post) => void;
}

export default function PostComposer({ avatar, inputRef, onPosted }: PostComposerProps) {
  const [content, setContent] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [posting, setPosting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const preview = useImageUrl(image);

  const pickImage = (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = ''; // so the same file can be picked again
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) toast.error(problem);
    else setImage(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (posting || (!content.trim() && !image)) return;
    setPosting(true);
    try {
      const res = await createPost(content, image);
      onPosted(res.data.post);
      setContent('');
      setImage(null);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPosting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900/40 backdrop-blur-md border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-3">
      <div className="flex items-start gap-4">
        <img src={avatar || profile1} alt="Your avatar" className="w-10 h-10 rounded-full object-cover border border-slate-700" />
        <textarea
          ref={inputRef}
          rows={2}
          maxLength={3000}
          placeholder="Share your thoughts with the community..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 min-w-0 resize-y bg-slate-950/50 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 transition-all outline-none"
        />
      </div>
      {preview && (
        <div className="relative">
          <img src={preview} alt="Photo to post" className="w-full max-h-80 object-cover rounded-xl" />
          <button type="button" aria-label="Remove photo" onClick={() => setImage(null)} className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-white">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="flex items-center justify-between">
        <input ref={fileRef} type="file" accept={IMAGE_TYPES} hidden aria-label="Photo" onChange={(e) => pickImage(e.target.files?.[0])} />
        <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-indigo-400 transition-colors">
          <ImagePlus className="h-4 w-4" /> Add photo
        </button>
        <button type="submit" disabled={posting || (!content.trim() && !image)} className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-5 py-2.5 font-medium text-sm transition-all disabled:opacity-50">
          {posting ? 'Posting...' : 'Post'}
        </button>
      </div>
    </form>
  );
}

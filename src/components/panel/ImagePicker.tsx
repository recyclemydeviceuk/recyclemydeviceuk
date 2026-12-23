import { ImagePlus, Loader2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { adminAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText } from '../../utils/format';
import { useNotice } from './Notice';

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp';
export const MAX_IMAGE_MB = 5;

/** Says what is wrong with a picture before it is uploaded, or nothing when it is fine. */
export function imageProblem(file: File): string {
  if (!IMAGE_TYPES.split(',').includes(file.type)) return 'Choose a JPG, PNG or WebP picture.';
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `That picture is bigger than ${MAX_IMAGE_MB} MB. Choose a smaller one.`;
  return '';
}

interface ImagePickerProps {
  value: string;
  onChange: (url: string) => void;
  folder: 'devices' | 'blog' | 'pages';
  /** Shape of the preview, for example "aspect-video". */
  shape?: string;
}

/** Uploads a picture as soon as it is chosen and gives back its address. */
export default function ImagePicker({ value, onChange, folder, shape = 'aspect-square' }: ImagePickerProps) {
  const notify = useNotice();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file?: File) => {
    if (!file) return;
    const problem = imageProblem(file);
    if (problem) return notify(problem, 'error');
    setUploading(true);
    try {
      const response = (await adminAPI.utilities.uploadImage(file, folder)) as unknown as ApiResult<{ url: string }>;
      if (response.data) onChange(response.data.url);
    } catch (error) {
      notify(errorText(error, 'The picture could not be uploaded. Please try again.'), 'error');
    } finally {
      setUploading(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          upload(event.dataTransfer.files[0]);
        }}
        disabled={uploading}
        className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-ink-300 bg-ink-50 transition-colors hover:border-brand ${shape}`}
      >
        {value && <img src={value} alt="" className="absolute inset-0 h-full w-full object-contain" />}
        {uploading ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white/80">
            <Loader2 aria-label="Uploading" className="h-7 w-7 animate-spin text-brand" />
          </span>
        ) : (
          !value && (
            <span className="px-4 py-8 text-center text-sm text-ink-600">
              <ImagePlus aria-hidden="true" className="mx-auto mb-2 h-7 w-7 text-ink-400" />
              <span className="font-semibold text-brand-700">Choose a picture</span>
              <span className="mt-1 block text-xs">JPG, PNG or WebP, up to {MAX_IMAGE_MB} MB</span>
            </span>
          )
        )}
      </button>
      <input ref={input} type="file" accept={IMAGE_TYPES} onChange={(event) => upload(event.target.files?.[0])} className="hidden" aria-label="Picture" />
      {value && (
        <div className="mt-2 flex gap-4 text-sm">
          <button type="button" onClick={() => input.current?.click()} className="panel-link">
            Change
          </button>
          <button type="button" onClick={() => onChange('')} className="font-semibold text-ink-600 hover:text-red-600">
            Remove
          </button>
        </div>
      )}
    </div>
  );
}

import Image from '@tiptap/extension-image';
import { Editor, EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  LucideIcon,
  Minus,
  Quote,
  Redo2,
  Underline,
  Undo2,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ARTICLE_STYLE } from '../articleStyle';
import Field from './Field';
import ImagePicker from './ImagePicker';
import Modal from './Modal';

const EXTENSIONS = [
  StarterKit.configure({
    heading: { levels: [2, 3, 4] }, // the title is the page's only level 1 heading
    link: { openOnClick: false, defaultProtocol: 'https', HTMLAttributes: { target: null, rel: null } },
    code: false,
    codeBlock: false,
  }),
  Image,
];

function LinkForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const current: string = editor.getAttributes('link').href || '';
  const [address, setAddress] = useState(current);
  const [text, setText] = useState('');
  const { empty } = editor.state.selection;
  const needsText = empty && !current;

  const save = (event: FormEvent) => {
    event.preventDefault();
    const typed = address.trim();
    // "/sell/iphone-17" stays on this site, and "www.gov.uk" gets its https:// back
    const href = /^(\/|#|https?:|mailto:|tel:)/i.test(typed) ? typed : `https://${typed}`;
    if (needsText) {
      editor.chain().focus().insertContent({ type: 'text', text: text.trim(), marks: [{ type: 'link', attrs: { href } }] }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    }
    onClose();
  };

  return (
    <Modal
      title={current ? 'Change link' : 'Add a link'}
      onClose={onClose}
      footer={
        <>
          {current && (
            <button
              type="button"
              onClick={() => {
                editor.chain().focus().extendMarkRange('link').unsetLink().run();
                onClose();
              }}
              className="panel-btn panel-btn-outline"
            >
              Remove link
            </button>
          )}
          <button type="submit" form="article-link" className="panel-btn panel-btn-primary">
            Save link
          </button>
        </>
      }
    >
      <form id="article-link" onSubmit={save} className="space-y-4">
        {needsText && (
          <Field label="Words to show">
            <input data-first value={text} onChange={(event) => setText(event.target.value)} required maxLength={200} className="panel-input w-full" />
          </Field>
        )}
        <Field label="Address" hint="For a page on this website, start with a slash. For example /sell-your-phone">
          <input data-first value={address} onChange={(event) => setAddress(event.target.value)} required placeholder="/sell-your-phone" className="panel-input w-full" />
        </Field>
      </form>
    </Modal>
  );
}

function PictureForm({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const selected = editor.isActive('image') ? editor.getAttributes('image') : null;
  const [src, setSrc] = useState<string>(selected?.src || '');
  const [alt, setAlt] = useState<string>(selected?.alt || '');

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!src) return;
    editor.chain().focus().setImage({ src, alt: alt.trim() }).run();
    onClose();
  };

  return (
    <Modal
      title={selected ? 'Change picture' : 'Add a picture'}
      onClose={onClose}
      footer={
        <button type="submit" form="article-picture" disabled={!src} className="panel-btn panel-btn-primary">
          {selected ? 'Save picture' : 'Add picture'}
        </button>
      }
    >
      <form id="article-picture" onSubmit={save} className="space-y-4">
        <ImagePicker value={src} onChange={setSrc} folder="blog" shape="aspect-video" />
        <Field label="What does it show?" hint="Google and people who can’t see the picture read this.">
          <input value={alt} onChange={(event) => setAlt(event.target.value)} required maxLength={200} placeholder="An iPhone 15 packed in a padded envelope" className="panel-input w-full" />
        </Field>
      </form>
    </Modal>
  );
}

interface Tool {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
}

interface ArticleEditorProps {
  /** Only read when the editor opens. */
  initial: string;
  onChange: (html: string) => void;
}

/** Writing area for an article. It looks the way the article will on the website. */
export default function ArticleEditor({ initial, onChange }: ArticleEditorProps) {
  const [adding, setAdding] = useState<'' | 'link' | 'picture'>('');
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: initial,
    onUpdate: ({ editor: changed }) => onChange(changed.isEmpty ? '' : changed.getHTML()),
    editorProps: {
      attributes: { class: `${ARTICLE_STYLE} min-h-[420px] px-5 py-5 focus:outline-none sm:px-6`, 'aria-label': 'Article', role: 'textbox', 'aria-multiline': 'true' },
    },
  });
  const on = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      h2: current.isActive('heading', { level: 2 }),
      h3: current.isActive('heading', { level: 3 }),
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      underline: current.isActive('underline'),
      bullets: current.isActive('bulletList'),
      numbers: current.isActive('orderedList'),
      quote: current.isActive('blockquote'),
      link: current.isActive('link'),
      picture: current.isActive('image'),
      undo: current.can().undo(),
      redo: current.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();
  const groups: Tool[][] = [
    [
      { label: 'Heading', icon: Heading2, active: on.h2, run: () => chain().toggleHeading({ level: 2 }).run() },
      { label: 'Smaller heading', icon: Heading3, active: on.h3, run: () => chain().toggleHeading({ level: 3 }).run() },
    ],
    [
      { label: 'Bold', icon: Bold, active: on.bold, run: () => chain().toggleBold().run() },
      { label: 'Italic', icon: Italic, active: on.italic, run: () => chain().toggleItalic().run() },
      { label: 'Underline', icon: Underline, active: on.underline, run: () => chain().toggleUnderline().run() },
    ],
    [
      { label: 'Bullet list', icon: List, active: on.bullets, run: () => chain().toggleBulletList().run() },
      { label: 'Numbered list', icon: ListOrdered, active: on.numbers, run: () => chain().toggleOrderedList().run() },
      { label: 'Quote', icon: Quote, active: on.quote, run: () => chain().toggleBlockquote().run() },
      { label: 'Line', icon: Minus, run: () => chain().setHorizontalRule().run() },
    ],
    [
      { label: 'Link', icon: LinkIcon, active: on.link, run: () => setAdding('link') },
      { label: 'Picture', icon: ImagePlus, active: on.picture, run: () => setAdding('picture') },
    ],
    [
      { label: 'Undo', icon: Undo2, disabled: !on.undo, run: () => chain().undo().run() },
      { label: 'Redo', icon: Redo2, disabled: !on.redo, run: () => chain().redo().run() },
    ],
  ];

  return (
    <div className="rounded-2xl border border-ink-200 bg-white focus-within:border-brand">
      <div role="toolbar" aria-label="Formatting" className="sticky top-16 z-10 flex flex-wrap gap-1 rounded-t-2xl border-b border-ink-200 bg-white p-2 lg:top-0">
        {groups.map((tools, index) => (
          <div key={index} className="flex gap-1 border-r border-ink-200 pr-1 last:border-0">
            {tools.map(({ label, icon: Icon, active, disabled, run }) => (
              <button
                key={label}
                type="button"
                title={label}
                aria-label={label}
                aria-pressed={active}
                disabled={disabled}
                onMouseDown={(event) => event.preventDefault()} // keeps the words that are selected
                onClick={run}
                className={`rounded-lg p-2 transition-colors disabled:opacity-40 ${active ? 'bg-brand text-white' : 'text-ink-700 hover:bg-ink-100'}`}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        ))}
      </div>
      <EditorContent editor={editor} />
      {adding === 'link' && <LinkForm editor={editor} onClose={() => setAdding('')} />}
      {adding === 'picture' && <PictureForm editor={editor} onClose={() => setAdding('')} />}
    </div>
  );
}

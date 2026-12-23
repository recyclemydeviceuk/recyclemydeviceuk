/** How the body of an article looks, on its own page and while it is being written. */
export const ARTICLE_STYLE = [
  'prose-site break-words text-[15px] sm:text-base [&>*:first-child]:mt-0 [&_p]:mb-5 [&_h4]:mb-2 [&_h4]:mt-6',
  '[&_h4]:font-bold [&_h4]:text-ink-1000 [&_a]:font-semibold [&_a]:text-ink-1000 [&_a]:underline',
  '[&_a]:decoration-1 [&_a]:underline-offset-4 [&_a:hover]:decoration-2 [&_strong]:font-semibold',
  '[&_strong]:text-ink-1000 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6 [&_ol]:mb-5',
  '[&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_li]:marker:text-ink-400 [&_li>p]:mb-0 [&_blockquote]:my-6',
  '[&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-brand',
  '[&_blockquote]:bg-brand-50 [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:text-ink-800',
  '[&_code]:rounded-md [&_code]:bg-ink-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm',
  '[&_code]:text-ink-1000 [&_img]:my-8 [&_img]:rounded-2xl [&_figure]:my-8 [&_figcaption]:mt-2',
  '[&_figcaption]:text-sm [&_figcaption]:text-ink-500 [&_hr]:my-8 [&_hr]:border-ink-200 [&_table]:my-6 [&_td>p]:mb-0 [&_th>p]:mb-0',
  '[&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto',
].join(' ');

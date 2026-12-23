import { useManagedPage } from '../../seo/pageData';
import { LinkPills, Questions, WrittenText } from './Parts';

/** Text, questions and links the team added in the panel to a page the website already has. Goes at the end of a page. */
export default function PageExtras({ inset = true }: { inset?: boolean }) {
  const page = useManagedPage();
  if (page?.kind !== 'existing') return null;
  const { content, faqs, image, imageAlt, links } = page;
  if (!content && !image && !faqs?.length && !links?.length) return null;
  return (
    <div className={inset ? 'site-container' : undefined}>
      <WrittenText html={content} image={image} imageAlt={imageAlt} />
      <Questions id="page-questions" title="Questions" faqs={faqs} />
      <LinkPills id="page-links" title="Useful links" links={links} />
    </div>
  );
}

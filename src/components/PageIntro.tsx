interface PageIntroProps {
  title: string;
  text?: string;
}

/** Opening of every inner page: a title and, at most, one line. */
export default function PageIntro({ title, text }: PageIntroProps) {
  return (
    <div className="site-container pt-12 sm:pt-20">
      <h1 className="max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl">
        {title}
      </h1>
      {text && <p className="mt-4 max-w-xl text-lg leading-relaxed text-night-300">{text}</p>}
    </div>
  );
}

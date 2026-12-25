import { useMessages } from '@presentation/i18n/useMessages';
import { AetherIcon } from './icons';
import { parseCardText } from './parseCardText';

/** Renders card or ability text written in the catalogue's small markup. */
export function CardText({ text }: { text: string }) {
  const t = useMessages();
  return (
    <div className="space-y-1.5 text-sm leading-relaxed wide:leading-normal">
      {parseCardText(text).map((block, index) => {
        if (block.kind === 'or') {
          return (
            <p
              key={index}
              className="flex items-center gap-2 text-xs font-bold tracking-widest opacity-80"
            >
              <span aria-hidden="true" className="h-px flex-1 bg-current opacity-40" />
              {t.card.or}
              <span aria-hidden="true" className="h-px flex-1 bg-current opacity-40" />
            </p>
          );
        }
        if (block.kind === 'rule') return <hr key={index} className="border-current opacity-30" />;
        return (
          <p key={index}>
            {block.spans.map((span, spanIndex) => {
              if (span.style === 'aether') {
                const [amount, punctuation] = span.text.split('Æ');
                return (
                  <span key={spanIndex} className="whitespace-nowrap">
                    {amount}
                    <AetherIcon label={t.card.aether} />
                    {punctuation}
                  </span>
                );
              }
              if (span.style === 'bold') {
                return (
                  <strong key={spanIndex} className="font-bold">
                    {span.text}
                  </strong>
                );
              }
              if (span.style === 'hint') {
                return (
                  <em key={spanIndex} className="opacity-80">
                    {span.text}
                  </em>
                );
              }
              return span.text;
            })}
          </p>
        );
      })}
    </div>
  );
}

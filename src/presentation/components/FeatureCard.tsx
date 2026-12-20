interface FeatureCardProps {
  title: string;
  description: string;
  badge?: string;
}

export function FeatureCard({ title, description, badge }: FeatureCardProps) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-100">{title}</h2>
        {badge && (
          <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-300">
            {badge}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </section>
  );
}

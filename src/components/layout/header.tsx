import { Badge } from '@/components/ui/badge';

type HeaderProps = {
  title: string;
  subtitle?: string;
};

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur md:px-8">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{title}</h1>
        {subtitle ? <p className="text-xs text-slate-500">{subtitle}</p> : null}
      </div>
      <div className="flex items-center gap-3">
        <Badge variant="accent">Demo Data</Badge>
        <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white sm:flex">
          BV
        </div>
      </div>
    </header>
  );
}
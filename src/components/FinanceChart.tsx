import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

const PALETTE = ['#D7A6C9', '#7BA8C9', '#9089B8', '#3E6486', '#A06A92', '#5BA0C0', '#7B6DB0', '#C4A0B8'];

export interface FinanceChartData {
  type: 'pie' | 'bar' | 'summary';
  title?: string;
  currency?: string;
  data: { name: string; value: number; color?: string }[];
}

export function FinanceChart({ chart }: { chart: FinanceChartData }) {
  const sym = chart.currency ?? '€';

  if (chart.type === 'pie') {
    return (
      <div className="mt-3 p-3 rounded-xl bg-card/60 border border-border/50">
        {chart.title && <p className="text-xs font-semibold text-muted-foreground mb-2">{chart.title}</p>}
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={chart.data} cx="50%" cy="50%" innerRadius={52} outerRadius={80} paddingAngle={3} dataKey="value">
              {chart.data.map((entry, i) => (
                <Cell key={i} fill={entry.color ?? PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => [`${sym}${v.toFixed(2)}`, '']}
              contentStyle={{ background: '#0f1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
              labelStyle={{ color: '#E6EAF2' }}
            />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#9098A8' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (chart.type === 'bar') {
    return (
      <div className="mt-3 p-3 rounded-xl bg-card/60 border border-border/50">
        {chart.title && <p className="text-xs font-semibold text-muted-foreground mb-2">{chart.title}</p>}
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={chart.data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9098A8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9098A8' }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v: number) => [`${sym}${v.toFixed(2)}`, '']}
              contentStyle={{ background: '#0f1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }}
            />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {chart.data.map((entry, i) => (
                <Cell key={i} fill={entry.color ?? PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="mt-3 grid grid-cols-2 gap-2">
      {chart.data.map((item, i) => (
        <div key={i} className="p-2.5 rounded-xl bg-card/60 border border-border/50">
          <p className="text-[10px] text-muted-foreground leading-none mb-1">{item.name}</p>
          <p className="text-sm font-bold text-foreground">{sym}{Number(item.value).toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}

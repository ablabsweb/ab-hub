export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-2xl font-extrabold text-ab-black">{title}</h1>
      {sub && <p className="mt-1 text-sm text-gray-500">{sub}</p>}
      <div className="mt-2 h-1 w-14 rounded bg-ab-red" />
    </div>
  );
}

const tones = {
  green: "bg-green-100 text-green-800",
  red: "bg-red-100 text-red-800",
  gray: "bg-gray-100 text-gray-700",
  blue: "bg-blue-100 text-blue-800",
  amber: "bg-amber-100 text-amber-800",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-sm text-gray-400">{children}</p>;
}

export function Alert({ children, tone = "red" }: { children: React.ReactNode; tone?: "red" | "green" }) {
  return (
    <div
      className={`mb-4 rounded-lg px-4 py-2 text-sm ${
        tone === "red" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
      }`}
    >
      {children}
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: "red" | "green" }) {
  return (
    <div className="card">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
      <p
        className={`mt-1 font-display text-3xl font-extrabold ${
          tone === "red" ? "text-ab-red" : tone === "green" ? "text-ab-green" : "text-ab-black"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

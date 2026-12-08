const slots = [
  { time: "12:00", name: "أحمد منصور", service: "قصة شعر" },
  { time: "13:30", name: "كريم نادر", service: "حلاقة كاملة" },
  { time: "16:00", name: "محمود سامي", service: "تشذيب دقن" },
  { time: "18:00", name: "عمر خالد", service: "قصة شعر" },
];

export function TodayBoard() {
  return (
    <div className="panel rounded-2xl p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">مواعيد النهارده</h2>
        <span className="text-sm text-cream-dim">4 مواعيد</span>
      </div>
      <ul className="divide-y divide-[#e4e0d8]">
        {slots.map((slot) => (
          <li key={slot.time} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div>
              <p className="font-medium">{slot.name}</p>
              <p className="text-cream-dim">{slot.service}</p>
            </div>
            <span className="font-mono text-flame">{slot.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

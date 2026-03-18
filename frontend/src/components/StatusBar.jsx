export default function StatusBar({ health }) {
  if (!health) return null;

  const services = [
    { label: 'API', key: 'backend' },
    { label: 'Endee', key: 'endee' },
    { label: 'Ollama', key: 'ollama' },
  ];

  return (
    <div className="flex items-center gap-3">
      {services.map(({ label, key }) => {
        const status = health[key];
        const ok = status === 'ok';
        return (
          <div key={key} className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-sage-400' : 'bg-red-400'}`} />
            <span className={`text-xs ${ok ? 'text-ink-500' : 'text-red-400/70'}`}>
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}


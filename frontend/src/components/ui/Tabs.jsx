export default function Tabs({ tabs, active, onChange, label }) {
    return (
        <div className="max-w-full overflow-x-auto rounded-lg">
            <div role="group" aria-label={label} className="inline-flex gap-1 rounded-lg bg-gray-200/70 p-1">
                {tabs.map(({ id, name, icon: Icon, count }) => (
                    <button
                        key={id}
                        type="button"
                        aria-pressed={active === id}
                        onClick={() => onChange(id)}
                        className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-semibold -outline-offset-2 ${
                            active === id ? "bg-white text-blue-700 shadow-sm" : "text-gray-600 hover:text-gray-900"
                        }`}
                    >
                        {Icon && <Icon className="hidden h-4 w-4 sm:block" />}
                        {name}
                        {count !== undefined && <span className="font-medium text-gray-500">{count}</span>}
                    </button>
                ))}
            </div>
        </div>
    );
}

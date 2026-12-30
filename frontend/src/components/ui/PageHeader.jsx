export default function PageHeader({ title, description, children }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
            <div className="min-w-0">
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h1>
                {description && <p className="mt-1 text-gray-600">{description}</p>}
            </div>
            {children && <div className="flex max-w-full flex-wrap gap-3">{children}</div>}
        </div>
    );
}

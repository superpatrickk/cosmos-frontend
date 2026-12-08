import { Search, Plus } from "lucide-react";

const TopBar = ({
  title,
  subtitle,
  onAddNew,
  addNewLabel = "Add New",
  search = "",
  onSearch,
}) => {
  return (
    <header className="flex shrink-0 flex-col gap-3 border-b border-gray-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
      <div className="min-w-0">
        <h1 className="break-words text-lg font-bold text-gray-800 sm:text-xl">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">{subtitle}</p>
        )}
      </div>

      <div className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
        <div className="relative min-w-0 flex-1 sm:flex-none">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => onSearch?.(e.target.value)}
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-700 transition focus:border-pup-maroon focus:outline-none focus:ring-2 focus:ring-pup-maroon/20 sm:w-52"
          />
        </div>

        {onAddNew && (
          <button
            onClick={onAddNew}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-pup-maroon px-4 py-2 text-sm font-medium text-white transition-all hover:bg-pup-maroon-dark active:scale-95 sm:w-auto"
          >
            <Plus size={16} />
            {addNewLabel}
          </button>
        )}
      </div>
    </header>
  );
};

export default TopBar;
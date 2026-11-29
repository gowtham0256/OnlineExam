import { IconSearch, IconX } from './Icons.jsx';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  id,
}) {
  return (
    <div className="search-bar">
      <span className="search-bar-icon">
        <IconSearch size={16} />
      </span>
      <input
        id={id}
        type="search"
        className="field-control search-bar-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value && (
        <button
          type="button"
          className="search-bar-clear"
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <IconX size={15} />
        </button>
      )}
    </div>
  );
}

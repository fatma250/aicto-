import { FaSearch, FaTimes } from 'react-icons/fa'

function SearchBar({ 
  value, 
  onChange, 
  placeholder = 'Search...', 
  onClear,
  className = '',
  loading = false
}) {
  const handleClear = () => {
    if (onClear) {
      onClear()
    } else if (onChange) {
      onChange('')
    }
  }

  return (
    <div className={`professional-search-bar ${className} ${loading ? 'is-loading' : ''}`}>
      <div className="search-input-wrapper">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="search-input"
        />
        {value && (
          <button 
            type="button" 
            className="clear-button" 
            onClick={handleClear}
            aria-label="Clear search"
          >
            <FaTimes />
          </button>
        )}
        {loading && <div className="search-loader"></div>}
      </div>

      <style>{`
        .professional-search-bar {
          width: 100%;
          max-width: 600px;
          position: relative;
        }
        
        .search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          background: var(--white);
          border: 1.5px solid var(--gray-200);
          border-radius: 14px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: var(--shadow-sm);
        }
        
        .search-input-wrapper:focus-within {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1), var(--shadow);
          transform: translateY(-1px);
        }
        
        .search-icon {
          position: absolute;
          left: 16px;
          color: var(--gray-400);
          font-size: 0.95rem;
          pointer-events: none;
          transition: color 0.2s;
        }
        
        .search-input-wrapper:focus-within .search-icon {
          color: var(--primary-color);
        }
        
        .search-input {
          width: 100%;
          padding: 12px 16px 12px 48px;
          border: none;
          background: transparent;
          font-size: 0.95rem;
          font-weight: 500;
          color: var(--gray-800);
          outline: none;
          font-family: inherit;
        }
        
        .search-input::placeholder {
          color: var(--gray-400);
        }
        
        .clear-button {
          position: absolute;
          right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          border: none;
          background: var(--gray-100);
          color: var(--gray-500);
          cursor: pointer;
          transition: all 0.2s;
          padding: 0;
        }
        
        .clear-button:hover {
          background: var(--gray-200);
          color: var(--gray-700);
          transform: scale(1.1);
        }
        
        .search-loader {
          position: absolute;
          right: 40px;
          width: 16px;
          height: 16px;
          border: 2px solid var(--gray-200);
          border-top-color: var(--primary-color);
          border-radius: 50%;
          animation: search-spin 0.6s linear infinite;
        }
        
        @keyframes search-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default SearchBar
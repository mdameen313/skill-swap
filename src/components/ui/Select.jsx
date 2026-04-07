export default function Select({ label, options, error, className = '', ...props }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <select className={`select-field ${error ? 'border-red-500/50' : ''}`} {...props}>
        <option value="" className="bg-space-light">Select...</option>
        {options.map(opt => (
          <option key={opt} value={opt} className="bg-space-light">{opt}</option>
        ))}
      </select>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

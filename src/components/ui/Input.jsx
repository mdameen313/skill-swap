export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-300">
          {label}
        </label>
      )}
      <input className={`input-field ${error ? 'border-red-500/50 focus:border-red-500' : ''}`} {...props} />
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}

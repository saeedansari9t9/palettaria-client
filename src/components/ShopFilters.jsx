import { SlidersHorizontal, RotateCcw, X, Star, Sparkles, PackageCheck, Tag } from 'lucide-react';

const PRICE_PRESETS = [
  { label: 'Under Rs. 500', min: '', max: 500 },
  { label: 'Rs. 500 — 1,000', min: 500, max: 1000 },
  { label: 'Rs. 1,000 — 3,000', min: 1000, max: 3000 },
  { label: 'Above Rs. 3,000', min: 3000, max: '' },
];

export default function ShopFilters({
  availableCategories = [],
  categoryCounts = {},
  selectedCategories = [],
  onToggleCategory,
  onSelectAllCategories,
  priceBounds = { min: 0, max: 10000 },
  minPrice = '',
  maxPrice = '',
  onPriceChange,
  inStockOnly = false,
  onToggleInStock,
  inStockCount = 0,
  onSaleOnly = false,
  onToggleOnSale,
  onSaleCount = 0,
  minRating = 0,
  onRatingChange,
  onResetAll,
  activeFilterCount = 0,
  isMobile = false,
  onCloseMobile,
}) {
  const currentMax = maxPrice !== '' ? Number(maxPrice) : priceBounds.max;

  const isPresetActive = (preset) => {
    return String(minPrice) === String(preset.min) && String(maxPrice) === String(preset.max);
  };

  const handlePresetClick = (preset) => {
    if (isPresetActive(preset)) {
      onPriceChange('', '');
    } else {
      onPriceChange(preset.min, preset.max);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100/90 shadow-xs p-5 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600">
            <SlidersHorizontal size={16} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900 leading-tight">Filters</h2>
            {activeFilterCount > 0 && (
              <span className="text-[11px] font-semibold text-brand-600">
                {activeFilterCount} active
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {activeFilterCount > 0 && (
            <button
              onClick={onResetAll}
              className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-brand-600 transition-colors cursor-pointer py-1 px-2 rounded-lg hover:bg-gray-50"
              title="Reset all filters"
            >
              <RotateCcw size={12} />
              <span>Clear</span>
            </button>
          )}
          {isMobile && (
            <button
              onClick={onCloseMobile}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
              aria-label="Close filters"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* 1. Category Checkboxes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
            Categories
          </h3>
          {selectedCategories.length > 0 && (
            <button
              onClick={onSelectAllCategories}
              className="text-[11px] font-medium text-brand-600 hover:underline cursor-pointer"
            >
              All
            </button>
          )}
        </div>

        <div className="space-y-1">
          {availableCategories.map((cat) => {
            const isChecked = selectedCategories.includes(cat);
            const count = categoryCounts[cat] || 0;
            return (
              <label
                key={cat}
                className="flex items-center justify-between py-1.5 px-2 rounded-xl hover:bg-gray-50/80 cursor-pointer group transition-colors select-none"
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onToggleCategory(cat)}
                    className="w-4 h-4 rounded text-brand-500 accent-brand-500 focus:ring-brand-400 border-gray-300 cursor-pointer"
                  />
                  <span
                    className={`text-sm transition-colors ${
                      isChecked
                        ? 'font-bold text-gray-900'
                        : 'font-medium text-gray-700 group-hover:text-gray-900'
                    }`}
                  >
                    {cat}
                  </span>
                </div>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-semibold transition-colors ${
                    isChecked
                      ? 'bg-brand-100 text-brand-700'
                      : 'bg-gray-100 text-gray-400 group-hover:bg-gray-200/80 group-hover:text-gray-600'
                  }`}
                >
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2. Price Range */}
      <div className="space-y-3 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
            Price (PKR)
          </h3>
          {(minPrice !== '' || maxPrice !== '') && (
            <button
              onClick={() => onPriceChange('', '')}
              className="text-[11px] font-medium text-brand-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Live Display & Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-gray-600">
            <span>Rs. {(minPrice !== '' ? Number(minPrice) : priceBounds.min).toLocaleString()}</span>
            <span className="font-bold text-brand-600">
              Rs. {currentMax.toLocaleString()}
            </span>
          </div>

          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            step={50}
            value={currentMax}
            onChange={(e) => onPriceChange(minPrice, Number(e.target.value))}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-500"
          />
        </div>

        {/* Min / Max Inputs */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none font-medium">
              Rs.
            </span>
            <input
              type="number"
              placeholder="Min"
              min="0"
              value={minPrice}
              onChange={(e) => onPriceChange(e.target.value === '' ? '' : Math.max(0, Number(e.target.value)), maxPrice)}
              className="w-full pl-8 pr-2 py-1.5 text-xs font-medium text-gray-800 bg-gray-50/70 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <div className="relative">
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-gray-400 pointer-events-none font-medium">
              Rs.
            </span>
            <input
              type="number"
              placeholder="Max"
              min="0"
              value={maxPrice}
              onChange={(e) => onPriceChange(minPrice, e.target.value === '' ? '' : Math.max(0, Number(e.target.value)))}
              className="w-full pl-8 pr-2 py-1.5 text-xs font-medium text-gray-800 bg-gray-50/70 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRICE_PRESETS.map((p) => {
            const active = isPresetActive(p);
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => handlePresetClick(p)}
                className={`text-[11px] py-1 px-2.5 rounded-lg border font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-brand-500 text-white border-brand-500 shadow-2xs font-semibold'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50/40'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Availability & Special Deals */}
      <div className="space-y-2.5 pt-4 border-t border-gray-100">
        <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-2">
          Availability & Offers
        </h3>

        <label className="flex items-center justify-between py-1 px-2 rounded-xl hover:bg-gray-50/80 cursor-pointer group select-none">
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={onToggleInStock}
              className="w-4 h-4 rounded text-brand-500 accent-brand-500 focus:ring-brand-400 border-gray-300 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 flex items-center gap-1.5">
              <PackageCheck size={14} className="text-emerald-600" />
              In Stock Only
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-400">
            {inStockCount}
          </span>
        </label>

        <label className="flex items-center justify-between py-1 px-2 rounded-xl hover:bg-gray-50/80 cursor-pointer group select-none">
          <div className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={onSaleOnly}
              onChange={onToggleOnSale}
              className="w-4 h-4 rounded text-brand-500 accent-brand-500 focus:ring-brand-400 border-gray-300 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 flex items-center gap-1.5">
              <Tag size={14} className="text-accent-500" />
              On Sale / Discounts
            </span>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-400">
            {onSaleCount}
          </span>
        </label>
      </div>

      {/* 4. Customer Rating */}
      <div className="space-y-2 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
            Rating
          </h3>
          {minRating > 0 && (
            <button
              onClick={() => onRatingChange(0)}
              className="text-[11px] font-medium text-brand-600 hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-1">
          {[
            { val: 4, stars: 4, label: '4★ & above' },
            { val: 3, stars: 3, label: '3★ & above' },
            { val: 0, stars: 0, label: 'All Ratings' },
          ].map((item) => {
            const isSelected = minRating === item.val;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => onRatingChange(isSelected && item.val !== 0 ? 0 : item.val)}
                className={`w-full flex items-center justify-between py-1.5 px-2 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-brand-50/80 text-brand-700 font-semibold'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  {item.stars > 0 ? (
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={13}
                          className={
                            s <= item.stars
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-200 fill-gray-200'
                          }
                        />
                      ))}
                    </div>
                  ) : (
                    <Sparkles size={13} className="text-gray-400" />
                  )}
                  <span className="text-xs font-medium">{item.label}</span>
                </div>
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Apply Button */}
      {isMobile && (
        <div className="pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCloseMobile}
            className="w-full py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-xl text-sm shadow-brand transition-all cursor-pointer"
          >
            Apply Filters
          </button>
        </div>
      )}
    </div>
  );
}

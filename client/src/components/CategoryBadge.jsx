import { CATEGORY_META } from '../utils/categories.js';

export default function CategoryBadge({ category }) {
  const { icon: Icon, color } = CATEGORY_META[category] || CATEGORY_META.Others;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
      <Icon style={{ color }} /> {category}
    </span>
  );
}

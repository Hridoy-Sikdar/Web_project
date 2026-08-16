import { NEED_COLORS, NEED_ICONS } from "../../constants/themeConstants.jsx";

const NEED_TYPE_MAP = {
  'Food': 'Food & Water',
  'Medical': 'Medical Supplies',
  'Shelter': 'Emergency Shelter',
  'Rescue': 'Rescue Assistance',
};

export function CategoryBadge({ type }) {
  const displayType = NEED_TYPE_MAP[type] || type;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${NEED_COLORS[displayType]}`}>
      {NEED_ICONS[displayType]}
      <span>{type}</span>
    </span>
  );
}

// Map Legend Component - Shows room type color coding

import { ROOM_COLORS, ROOM_STROKE_COLORS, MapRoom } from '@/types/mapTypes';

interface MapLegendProps {
  visible?: boolean;
}

export default function MapLegend({ visible = true }: MapLegendProps) {
  if (!visible) return null;

  const legendItems: Array<{ category: MapRoom['category']; label: string }> = [
    { category: 'office', label: 'Office' },
    { category: 'classroom', label: 'Classroom' },
    { category: 'lab', label: 'Laboratory' },
    { category: 'toilet', label: 'Restroom' },
    { category: 'stairs', label: 'Stairs' },
    { category: 'elevator', label: 'Elevator' },
    { category: 'entrance', label: 'Entrance' },
    { category: 'corridor', label: 'Corridor' },
  ];

  return (
    <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg border border-slate-200 p-3 z-10">
      <h4 className="text-xs font-semibold text-slate-700 mb-2">Room Types</h4>
      <div className="grid grid-cols-2 gap-2">
        {legendItems.map(item => (
          <div key={item.category} className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded border"
              style={{
                backgroundColor: ROOM_COLORS[item.category],
                borderColor: ROOM_STROKE_COLORS[item.category],
                borderWidth: '1.5px',
              }}
            />
            <span className="text-[10px] text-slate-600">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

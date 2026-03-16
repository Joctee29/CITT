import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export default function CoordinateHelper() {
  return (
    <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Info className="w-5 h-5" />
          Coordinate Helper
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h4 className="font-semibold text-sm mb-2">How Coordinates Work:</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white dark:bg-gray-900 p-2 rounded">
              <strong>X Coordinate (Left ↔ Right):</strong>
              <ul className="mt-1 space-y-0.5 text-muted-foreground">
                <li>• 0-20 = Left side</li>
                <li>• 40-60 = Center</li>
                <li>• 80-100 = Right side</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-gray-900 p-2 rounded">
              <strong>Y Coordinate (Top ↕ Bottom):</strong>
              <ul className="mt-1 space-y-0.5 text-muted-foreground">
                <li>• 0-20 = Top</li>
                <li>• 40-60 = Center</li>
                <li>• 80-100 = Bottom</li>
              </ul>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-sm mb-2">Common Position Examples:</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="space-y-1">
              <div className="bg-white dark:bg-gray-900 p-1.5 rounded">
                <strong>Corners:</strong>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  <li>• Top Left: (10, 10)</li>
                  <li>• Top Right: (90, 10)</li>
                  <li>• Bottom Left: (10, 90)</li>
                  <li>• Bottom Right: (90, 90)</li>
                </ul>
              </div>
            </div>
            <div className="space-y-1">
              <div className="bg-white dark:bg-gray-900 p-1.5 rounded">
                <strong>Other Positions:</strong>
                <ul className="mt-1 space-y-0.5 text-muted-foreground">
                  <li>• Center: (50, 50)</li>
                  <li>• Left side: (15, 50)</li>
                  <li>• Right side: (85, 50)</li>
                  <li>• Top center: (50, 15)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-2 rounded">
          <h4 className="font-semibold text-sm mb-2">Important Tips:</h4>
          <ul className="text-xs space-y-1 text-muted-foreground">
            <li>✓ <strong>Staircases:</strong> Add as room with type "staircase"</li>
            <li>✓ <strong>Entrances:</strong> Add as room with type "entrance"</li>
            <li>✓ <strong>Test:</strong> After adding, check on Main Portal</li>
            <li>✓ <strong>Adjust:</strong> If not correct, edit and change coordinates</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

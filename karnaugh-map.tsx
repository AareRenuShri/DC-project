import { Card } from "@/components/ui/card";
import { Grid3X3 } from "lucide-react";
import type { BooleanSimplificationResponse } from "@shared/schema";

interface KarnaughMapProps {
  variables: string[];
  kmap: BooleanSimplificationResponse['kmap'];
}

export function KarnaughMap({ variables, kmap }: KarnaughMapProps) {
  const getKMapLayout = () => {
    if (variables.length === 2) {
      return { rows: 2, cols: 2, rowLabels: ["0", "1"], colLabels: ["0", "1"] };
    } else if (variables.length === 3) {
      return { rows: 2, cols: 4, rowLabels: ["0", "1"], colLabels: ["00", "01", "11", "10"] };
    } else if (variables.length === 4) {
      return { rows: 4, cols: 4, rowLabels: ["00", "01", "11", "10"], colLabels: ["00", "01", "11", "10"] };
    } else {
      return { rows: 4, cols: 8, rowLabels: ["00", "01", "11", "10"], colLabels: ["000", "001", "011", "010", "110", "111", "101", "100"] };
    }
  };

  const getKMapIndex = (row: number, col: number) => {
    if (variables.length === 2) {
      return row * 2 + col;
    } else if (variables.length === 3) {
      const grayCode = [0, 1, 3, 2]; // Gray code for columns
      return row * 4 + grayCode[col];
    } else if (variables.length === 4) {
      const rowGray = [0, 1, 3, 2];
      const colGray = [0, 1, 3, 2];
      return rowGray[row] * 4 + colGray[col];
    } else {
      // 5 variables - simplified representation
      const rowGray = [0, 1, 3, 2];
      const colGray = [0, 1, 3, 2, 6, 7, 5, 4];
      return rowGray[row] * 8 + colGray[col];
    }
  };

  const getCellGroup = (index: number) => {
    return kmap.groups.find(group => group.cells.includes(index));
  };

  const layout = getKMapLayout();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground flex items-center">
          <Grid3X3 className="text-primary mr-3 w-5 h-5" />
          Karnaugh Map
        </h3>
        <div className="text-sm text-muted-foreground">
          {variables.length}-Variable K-Map
        </div>
      </div>
      
      <div className="flex justify-center" data-testid="kmap-visualization">
        <div className="inline-block">
          {/* K-Map Labels */}
          <div className="mb-2 flex justify-center">
            <div className={`grid gap-1 text-xs text-muted-foreground font-mono`} 
                 style={{ gridTemplateColumns: `3rem repeat(${layout.cols}, 3rem)` }}>
              <div className="w-12"></div>
              {layout.colLabels.map((label, index) => (
                <div key={index} className="w-12 text-center">{label}</div>
              ))}
            </div>
          </div>
          
          {/* K-Map Grid */}
          <div className={`grid gap-1`} 
               style={{ gridTemplateColumns: `3rem repeat(${layout.cols}, 3rem)` }}>
            {Array.from({ length: layout.rows }, (_, rowIndex) => (
              <>
                <div key={`row-${rowIndex}`} className="flex items-center justify-center text-xs text-muted-foreground font-mono h-12">
                  {layout.rowLabels[rowIndex]}
                </div>
                {Array.from({ length: layout.cols }, (_, colIndex) => {
                  const kmapIndex = getKMapIndex(rowIndex, colIndex);
                  const value = kmap.values[kmapIndex] || 0;
                  const group = getCellGroup(kmapIndex);
                  
                  return (
                    <div
                      key={`cell-${rowIndex}-${colIndex}`}
                      className={`kmap-cell w-12 h-12 border-2 rounded-lg flex items-center justify-center font-mono font-bold cursor-pointer transition-all hover:border-primary ${
                        value === 1 
                          ? group 
                            ? `bg-accent border-accent-foreground` 
                            : 'bg-accent border-accent-foreground'
                          : 'bg-background border-border'
                      }`}
                      style={{
                        backgroundColor: group && value === 1 ? group.color + '20' : undefined,
                        borderColor: group && value === 1 ? group.color : undefined,
                      }}
                      data-testid={`kmap-cell-${kmapIndex}`}
                    >
                      {value}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
          
          {/* Variable Labels */}
          <div className="mt-3 text-center">
            <div className="text-xs text-muted-foreground font-mono">
              {variables.length === 2 ? `${variables[1]} / ${variables[0]}` :
               variables.length === 3 ? `${variables[1]}${variables[2]} / ${variables[0]}` :
               variables.length === 4 ? `${variables[2]}${variables[3]} / ${variables[0]}${variables[1]}` :
               `${variables[2]}${variables[3]}${variables[4]} / ${variables[0]}${variables[1]}`}
            </div>
          </div>
        </div>
      </div>

      {/* Grouping Legend */}
      {kmap.groups.length > 0 && (
        <div className="mt-6 p-4 bg-muted rounded-lg" data-testid="kmap-groups">
          <h4 className="text-sm font-medium text-foreground mb-2">Identified Groups</h4>
          <div className="space-y-2">
            {kmap.groups.map((group, index) => (
              <div key={group.id} className="flex items-center space-x-3">
                <div 
                  className="w-4 h-4 rounded border border-border"
                  style={{ backgroundColor: group.color }}
                ></div>
                <span className="text-sm font-mono text-foreground">
                  Group {index + 1}: {group.term}
                </span>
                <span className="text-xs text-muted-foreground">
                  {group.cells.length} cells
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

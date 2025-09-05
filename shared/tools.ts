// Allow any MCP tool name. Specific tools are validated at runtime.
export type ToolName = string;

// From "NodeAttributes (normalized)"
export interface NodeAttributes {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  opacity?: number; // 0..1
  name?: string;
  fill?: string; // hex #RRGGBB[AA] or rgba()
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number | { tl: number; tr: number; br: number; bl: number };
  clipContent?: boolean;
  zIndex?: number;
  layout?: {
    direction?: 'row' | 'column';
    gap?: number;
    align?: 'start' | 'center' | 'end' | 'stretch';
  };
}

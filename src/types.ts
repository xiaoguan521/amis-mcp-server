/**
 * Type definitions for amis-mcp-server
 */

/** Supported chart types */
export type ChartType = 
  | 'pie' 
  | 'bar' 
  | 'horizontal-bar' 
  | 'grouped-bar' 
  | 'line' 
  | 'funnel' 
  | 'radar' 
  | 'gauge';

/** Layout modes for page assembly */
export type LayoutMode = 'simple' | 'dashboard' | 'grid';

/** Component definition from database */
export interface ComponentDefinition {
  component_id: string;
  component_name: string;
  description: string;
  template_path: string;
  params_schema: Record<string, unknown>;
  default_params: Record<string, unknown>;
  is_active: boolean;
}

/** Component reference for page generation */
export interface ComponentRef {
  component_id: string;
  params?: Record<string, unknown>;
}

/** Tab configuration for multi-tab pages */
export interface TabConfig {
  title: string;
  components: ComponentRef[];
}

/** Rendered tab with assembled components */
export interface RenderedTab {
  title: string;
  renderedComponents: AmisSchema[];
}

/** Generic AMIS Schema type */
export interface AmisSchema {
  type: string;
  [key: string]: unknown;
}

/** MCP Tool input for generate_page_schema */
export interface GeneratePageSchemaInput {
  title?: string;
  layout?: LayoutMode;
  components?: ComponentRef[] | string;
  tabs?: TabConfig[] | string;
}

/** Simplified chart types for quick tools */
export type SimpleChartType = 'pie' | 'bar' | 'line' | 'funnel';

/** MCP Tool input for create_chart (simplified) */
export interface CreateChartInput {
  chart_type: SimpleChartType;
  api: string;
  title?: string;
  height?: number;
  drilldown_api?: string;
}

/** Page item for create_page tool */
export interface PageItem {
  type: 'chart' | 'table';
  // Chart specific
  chart_type?: SimpleChartType;
  // Common
  api: string;
  title?: string;
  // Table specific
  columns?: Array<{ name: string; label: string; type?: string }>;
}

/** MCP Tool input for create_page (simplified) */
export interface CreatePageInput {
  title?: string;
  layout?: 'simple' | 'dashboard';
  items: PageItem[] | string;
}

/** Error codes for MCP responses */
export const ErrorCodes = {
  // Parameter errors (1xxx)
  INVALID_PARAMS: { code: 1001, message: 'Invalid parameters' },
  MISSING_REQUIRED_PARAM: { code: 1002, message: 'Missing required parameter' },
  INVALID_JSON_FORMAT: { code: 1003, message: 'Invalid JSON format' },
  
  // Resource errors (2xxx)
  RESOURCE_NOT_FOUND: { code: 2001, message: 'Resource not found' },
  COMPONENT_NOT_FOUND: { code: 2002, message: 'Component not found' },
  PAGE_NOT_FOUND: { code: 2003, message: 'Page not found' },
  TEMPLATE_NOT_FOUND: { code: 2004, message: 'Template not found' },
  
  // Render errors (3xxx)
  RENDER_FAILED: { code: 3001, message: 'Template render failed' },
  INVALID_TEMPLATE_OUTPUT: { code: 3002, message: 'Template output is not valid JSON' },
  
  // Database errors (4xxx)
  DATABASE_ERROR: { code: 4001, message: 'Database error' },
  
  // Unknown errors (9xxx)
  UNKNOWN_TOOL: { code: 9001, message: 'Unknown tool' },
  UNKNOWN_RESOURCE: { code: 9002, message: 'Unknown resource' },
  INTERNAL_ERROR: { code: 9999, message: 'Internal error' }
} as const;

export type ErrorCode = typeof ErrorCodes[keyof typeof ErrorCodes];

/** MCP content response */
export interface McpContentResponse {
  content: Array<{ type: string; text: string }>;
  isError?: boolean;
}

/** Component store interface for custom implementations */
export interface ComponentStore {
  getActiveComponents(): Promise<ComponentDefinition[]>;
  getComponentsByIds(ids: string[]): Promise<ComponentDefinition[]>;
  getPageByKey?(pageKey: string): Promise<AmisSchema | null>;
}

/** Chart adapter options */
export interface ChartAdapterOptions {
  smooth?: boolean;
  showArea?: boolean;
  [key: string]: unknown;
}

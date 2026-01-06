/**
 * amis-mcp-server
 * MCP Server for generating AMIS page schemas with AI assistance
 */

// Core exports
export { AmisMcpServer, createMcpServer } from './server';
export type { McpServerOptions } from './server';

// Renderer exports
export { TemplateRenderer, createRenderer } from './renderer';
export type { RendererOptions } from './renderer';

// Adapter exports
export { adapters, getAdapterByType } from './adapters';
export {
  getPieAdapter,
  getBarAdapter,
  getHorizontalBarAdapter,
  getGroupedBarAdapter,
  getLineAdapter,
  getFunnelAdapter,
  getRadarAdapter,
  getGaugeAdapter
} from './adapters';

// Error handling exports
export { ErrorCodes, createErrorResponse, createSuccessResponse } from './errors';

// Type exports
export type {
  ChartType,
  LayoutMode,
  ComponentDefinition,
  ComponentRef,
  TabConfig,
  RenderedTab,
  AmisSchema,
  GeneratePageSchemaInput,
  SimpleChartType,
  CreateChartInput,
  CreatePageInput,
  PageItem,
  ErrorCode,
  McpContentResponse,
  ComponentStore,
  ChartAdapterOptions
} from './types';

/**
 * MCP Server for AMIS Schema Generation
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  CallToolRequestSchema
} from '@modelcontextprotocol/sdk/types.js';

import { TemplateRenderer, createRenderer } from './renderer';
import { ErrorCodes, createErrorResponse, createSuccessResponse } from './errors';
import type {
  ComponentStore,
  ComponentDefinition,
  ComponentRef,
  TabConfig,
  LayoutMode,
  GeneratePageSchemaInput,
  CreateChartInput,
  CreatePageInput,
  PageItem,
  AmisSchema
} from './types';

export interface McpServerOptions {
  /** Server name */
  name?: string;
  /** Server version */
  version?: string;
  /** Template renderer instance */
  renderer?: TemplateRenderer;
  /** Component store for database access */
  componentStore: ComponentStore;
  /** Logger function */
  logger?: (message: string, ...args: unknown[]) => void;
}

export class AmisMcpServer {
  private server: Server;
  private renderer: TemplateRenderer;
  private store: ComponentStore;
  private log: (message: string, ...args: unknown[]) => void;

  constructor(options: McpServerOptions) {
    this.renderer = options.renderer || createRenderer();
    this.store = options.componentStore;
    this.log = options.logger || console.log;

    this.server = new Server(
      {
        name: options.name || 'amis-mcp-server',
        version: options.version || '1.0.0'
      },
      {
        capabilities: {
          resources: {},
          tools: {}
        }
      }
    );

    this.registerHandlers();
  }

  private registerHandlers(): void {
    this.registerResources();
    this.registerTools();
  }

  private registerResources(): void {
    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => ({
      resources: [
        {
          uri: 'component://library',
          name: 'Component Library',
          description: 'Available AMIS components with their component_id, params_schema and descriptions.',
          mimeType: 'application/json'
        }
      ]
    }));

    // Read resource content
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      if (uri === 'component://library') {
        const components = await this.store.getActiveComponents();
        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(components, null, 2)
          }]
        };
      }

      throw new Error(`[${ErrorCodes.UNKNOWN_RESOURCE.code}] Unknown resource: ${uri}`);
    });
  }

  private registerTools(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: [
        {
          name: 'list_components',
          description: 'Get all available components with their parameter schemas.',
          inputSchema: {
            type: 'object',
            properties: {},
            required: []
          }
        },
        {
          name: 'create_chart',
          description: '快速创建图表组件。返回可直接使用的 AMIS 图表 schema。',
          inputSchema: {
            type: 'object',
            properties: {
              chart_type: {
                type: 'string',
                enum: ['pie', 'bar', 'line', 'funnel'],
                description: '图表类型: pie(饼图), bar(柱状图), line(折线图), funnel(漏斗图)'
              },
              api: {
                type: 'string',
                description: '数据接口地址，如 /api/stats'
              },
              title: {
                type: 'string',
                description: '图表标题（可选）'
              },
              height: {
                type: 'number',
                description: '图表高度，默认 400（可选）'
              },
              drilldown_api: {
                type: 'string',
                description: '钻取详情接口地址（可选）'
              }
            },
            required: ['chart_type', 'api']
          }
        },
        {
          name: 'create_page',
          description: '快速创建包含多个组件的 AMIS 页面。支持图表和表格组件。',
          inputSchema: {
            type: 'object',
            properties: {
              title: {
                type: 'string',
                description: '页面标题（可选）'
              },
              layout: {
                type: 'string',
                enum: ['simple', 'dashboard'],
                description: '布局模式: simple(简单), dashboard(仪表盘)，默认 simple'
              },
              items: {
                type: 'array',
                description: '组件列表',
                items: {
                  type: 'object',
                  properties: {
                    type: {
                      type: 'string',
                      enum: ['chart', 'table'],
                      description: '组件类型: chart(图表), table(表格)'
                    },
                    chart_type: {
                      type: 'string',
                      enum: ['pie', 'bar', 'line', 'funnel'],
                      description: '图表类型（type=chart 时必需）'
                    },
                    api: {
                      type: 'string',
                      description: '数据接口地址'
                    },
                    title: {
                      type: 'string',
                      description: '组件标题（可选）'
                    },
                    columns: {
                      type: 'array',
                      description: '表格列定义（type=table 时可选）',
                      items: {
                        type: 'object',
                        properties: {
                          name: { type: 'string' },
                          label: { type: 'string' },
                          type: { type: 'string' }
                        }
                      }
                    }
                  },
                  required: ['type', 'api']
                }
              }
            },
            required: ['items']
          }
        },
        {
          name: 'generate_page_schema',
          description: 'Generate AMIS page schema from component list. Supports single page mode (components array) or tabs mode (tabs array).',
          inputSchema: {
            type: 'object',
            properties: {
              title: {
                type: 'string',
                description: 'Page title',
                default: 'Generated Page'
              },
              layout: {
                type: 'string',
                description: 'Layout mode',
                enum: ['simple', 'dashboard'],
                default: 'simple'
              },
              components: {
                type: 'array',
                description: 'Component list for single page mode',
                items: {
                  type: 'object',
                  properties: {
                    component_id: { type: 'string' },
                    params: { type: 'object' }
                  },
                  required: ['component_id']
                }
              },
              tabs: {
                type: 'array',
                description: 'Tab configurations for multi-tab mode',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    components: { type: 'array' }
                  },
                  required: ['title', 'components']
                }
              }
            }
          }
        }
      ]
    }));

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request): Promise<{ content: Array<{ type: string; text: string }>; isError?: boolean }> => {
      const { name, arguments: args } = request.params;

      if (name === 'list_components') {
        return this.handleListComponents();
      }

      if (name === 'create_chart') {
        return this.handleCreateChart(args as unknown as CreateChartInput);
      }

      if (name === 'create_page') {
        return this.handleCreatePage(args as unknown as CreatePageInput);
      }

      if (name === 'generate_page_schema') {
        return this.handleGeneratePageSchema(args as GeneratePageSchemaInput);
      }

      throw new Error(`[${ErrorCodes.UNKNOWN_TOOL.code}] Unknown tool: ${name}`);
    });
  }

  private async handleListComponents() {
    const components = await this.store.getActiveComponents();
    return createSuccessResponse(components.map(c => ({
      component_id: c.component_id,
      name: c.component_name,
      description: c.description,
      params_schema: c.params_schema,
      default_params: c.default_params
    })));
  }

  /**
   * Handle create_chart - simplified chart creation
   */
  private async handleCreateChart(args: CreateChartInput) {
    const { chart_type, api, title, height, drilldown_api } = args;

    if (!chart_type || !api) {
      return createErrorResponse(ErrorCodes.MISSING_REQUIRED_PARAM, "'chart_type' and 'api' are required");
    }

    // Map to chart_with_ai component
    const componentId = 'chart_with_ai';
    const components = await this.store.getComponentsByIds([componentId]);
    
    if (components.length === 0) {
      return createErrorResponse(ErrorCodes.COMPONENT_NOT_FOUND, `Component '${componentId}' not found`);
    }

    const def = components[0];
    const params: Record<string, unknown> = {
      chart_type,
      api_url: api,
      title: title || '',
      height: height || 400,
      enable_drilldown: !!drilldown_api
    };

    if (drilldown_api) {
      params.drilldown_api = drilldown_api;
    }

    try {
      const schema = this.renderer.renderComponent(def.template_path, params);
      return createSuccessResponse(schema);
    } catch (e) {
      return createErrorResponse(ErrorCodes.RENDER_FAILED, (e as Error).message);
    }
  }

  /**
   * Handle create_page - simplified page creation with multiple components
   */
  private async handleCreatePage(args: CreatePageInput) {
    let { title = 'Generated Page', layout = 'simple', items } = args;

    // Parse string input
    if (typeof items === 'string') {
      try {
        const parsed = JSON.parse(items);
        if (!Array.isArray(parsed)) {
          return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, "'items' must be a JSON array");
        }
        items = parsed;
      } catch (e) {
        return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, `Failed to parse 'items': ${(e as Error).message}`);
      }
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return createErrorResponse(ErrorCodes.MISSING_REQUIRED_PARAM, "'items' array is required and must not be empty");
    }

    // Collect component IDs needed
    const componentIds = new Set<string>();
    for (const item of items) {
      if (item.type === 'chart') {
        componentIds.add('chart_with_ai');
      } else if (item.type === 'table') {
        componentIds.add('crud_table');
      }
    }

    // Get component definitions
    const componentDefs = await this.store.getComponentsByIds([...componentIds]);
    const defMap = new Map(componentDefs.map(d => [d.component_id, d]));

    const errors: string[] = [];
    const renderedComponents: AmisSchema[] = [];

    for (const item of items as PageItem[]) {
      if (item.type === 'chart') {
        const def = defMap.get('chart_with_ai');
        if (!def) {
          errors.push("Component 'chart_with_ai' not found");
          continue;
        }

        const params: Record<string, unknown> = {
          chart_type: item.chart_type || 'bar',
          api_url: item.api,
          title: item.title || '',
          height: 400
        };

        try {
          const schema = this.renderer.renderComponent(def.template_path, params);
          renderedComponents.push(schema);
        } catch (e) {
          errors.push(`Failed to render chart: ${(e as Error).message}`);
        }
      } else if (item.type === 'table') {
        const def = defMap.get('crud_table');
        if (!def) {
          errors.push("Component 'crud_table' not found");
          continue;
        }

        const params: Record<string, unknown> = {
          api_url: item.api,
          title: item.title || ''
        };

        if (item.columns && item.columns.length > 0) {
          params.columns = item.columns;
        }

        try {
          const schema = this.renderer.renderComponent(def.template_path, params);
          renderedComponents.push(schema);
        } catch (e) {
          errors.push(`Failed to render table: ${(e as Error).message}`);
        }
      } else {
        errors.push(`Unknown item type: ${item.type}`);
      }
    }

    if (errors.length > 0 && renderedComponents.length === 0) {
      return createErrorResponse(ErrorCodes.RENDER_FAILED, errors.join('; '));
    }

    const pageSchema = this.renderer.assemblePage(layout as LayoutMode, title, renderedComponents);

    if (errors.length > 0) {
      // Partial success - include warnings
      return createSuccessResponse({
        ...pageSchema,
        _warnings: errors
      });
    }

    return createSuccessResponse(pageSchema);
  }

  private async handleGeneratePageSchema(args: GeneratePageSchemaInput) {
    let { title = 'Generated Page', layout = 'simple', components, tabs } = args;

    // Parse string inputs
    if (typeof components === 'string') {
      try {
        const parsed = JSON.parse(components);
        if (!Array.isArray(parsed)) {
          return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, "'components' must be a JSON array");
        }
        components = parsed;
      } catch (e) {
        return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, `Failed to parse 'components': ${(e as Error).message}`);
      }
    }

    if (typeof tabs === 'string') {
      try {
        const parsed = JSON.parse(tabs);
        if (!Array.isArray(parsed)) {
          return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, "'tabs' must be a JSON array");
        }
        tabs = parsed;
      } catch (e) {
        return createErrorResponse(ErrorCodes.INVALID_JSON_FORMAT, `Failed to parse 'tabs': ${(e as Error).message}`);
      }
    }

    if (!components && !tabs) {
      return createErrorResponse(ErrorCodes.MISSING_REQUIRED_PARAM, "'components' or 'tabs'");
    }

    // Collect all component IDs
    const allComponentIds: string[] = [];
    if (tabs && Array.isArray(tabs)) {
      tabs.forEach((tab: TabConfig) => {
        if (tab.components) {
          allComponentIds.push(...tab.components.map(c => c.component_id));
        }
      });
    } else if (components && Array.isArray(components)) {
      allComponentIds.push(...components.map((c: ComponentRef) => c.component_id));
    }

    if (allComponentIds.length === 0) {
      return createErrorResponse(ErrorCodes.MISSING_REQUIRED_PARAM, 'No components specified');
    }

    // Get component definitions
    const uniqueIds = [...new Set(allComponentIds)];
    const componentDefs = await this.store.getComponentsByIds(uniqueIds);
    const defMap = new Map(componentDefs.map(d => [d.component_id, d]));

    const errors: string[] = [];

    // Render components helper
    const renderComponents = (compList: ComponentRef[]) => {
      const rendered = [];
      for (const comp of compList) {
        const def = defMap.get(comp.component_id);
        if (!def) {
          errors.push(`Component not found: ${comp.component_id}`);
          continue;
        }
        try {
          const schema = this.renderer.renderComponent(def.template_path, comp.params || {});
          rendered.push(schema);
        } catch (e) {
          errors.push(`Failed to render ${comp.component_id}: ${(e as Error).message}`);
        }
      }
      return rendered;
    };

    let pageSchema;

    if (tabs && Array.isArray(tabs) && tabs.length > 0) {
      // Tabs mode
      const tabsData = tabs.map((tab: TabConfig) => ({
        title: tab.title || 'Untitled',
        renderedComponents: renderComponents(tab.components || [])
      }));

      if (errors.length > 0) {
        return createErrorResponse(ErrorCodes.RENDER_FAILED, errors.join('; '));
      }

      pageSchema = this.renderer.assemblePageWithTabs(layout as LayoutMode, title, tabsData);
    } else {
      // Single page mode
      const renderedComponents = renderComponents(components as ComponentRef[]);

      if (errors.length > 0) {
        return createErrorResponse(ErrorCodes.RENDER_FAILED, errors.join('; '));
      }

      pageSchema = this.renderer.assemblePage(layout as LayoutMode, title, renderedComponents);
    }

    return createSuccessResponse(pageSchema);
  }

  /**
   * Start the MCP server with stdio transport
   */
  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    this.log('MCP Server started (stdio transport)');
  }

  /**
   * Get the underlying Server instance
   */
  getServer(): Server {
    return this.server;
  }
}

/**
 * Create and start an MCP server
 */
export async function createMcpServer(options: McpServerOptions): Promise<AmisMcpServer> {
  const server = new AmisMcpServer(options);
  return server;
}

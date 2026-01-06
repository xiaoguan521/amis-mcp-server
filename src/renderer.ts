/**
 * Template Renderer
 * Renders Nunjucks templates to AMIS JSON schemas
 */

import * as nunjucks from 'nunjucks';
import * as path from 'path';
import type { AmisSchema, LayoutMode, RenderedTab } from './types';

export interface RendererOptions {
  /** Path to templates directory */
  templatesDir: string;
  /** Whether to cache templates (default: false for dev) */
  noCache?: boolean;
  /** Auto-escape HTML (default: false for JSON output) */
  autoescape?: boolean;
}

export class TemplateRenderer {
  private env: nunjucks.Environment;
  private templatesDir: string;

  constructor(options: RendererOptions) {
    this.templatesDir = options.templatesDir;
    
    this.env = nunjucks.configure(options.templatesDir, {
      autoescape: options.autoescape ?? false,
      throwOnUndefined: false,
      noCache: options.noCache ?? true
    });

    // Add tojson filter (like Jinja2)
    this.env.addFilter('tojson', (obj: unknown) => JSON.stringify(obj));
    
    // Add replace filter
    this.env.addFilter('replace', (str: string, pattern: string, replacement: string) => {
      return str.replace(new RegExp(pattern, 'g'), replacement);
    });
  }

  /**
   * Render a component template
   * @param templatePath - Relative path to template file
   * @param params - Template parameters
   * @returns Parsed AMIS schema
   */
  renderComponent(templatePath: string, params: Record<string, unknown> = {}): AmisSchema {
    try {
      const jsonStr = this.env.render(templatePath, params);
      return JSON.parse(jsonStr) as AmisSchema;
    } catch (error) {
      if (error instanceof SyntaxError) {
        throw new Error(`Template output is not valid JSON: ${error.message}`);
      }
      throw error;
    }
  }

  /**
   * Assemble page schema from components (single page mode)
   * @param layout - Layout mode
   * @param title - Page title
   * @param componentSchemas - Array of rendered component schemas
   */
  assemblePage(layout: LayoutMode, title: string, componentSchemas: AmisSchema[]): AmisSchema {
    const pageSchema: AmisSchema = {
      type: 'container',
      body: []
    };

    if (layout === 'dashboard' || layout === 'grid') {
      // Dashboard layout: grid with 2 columns
      pageSchema.body = {
        type: 'grid',
        columns: componentSchemas.map(comp => ({
          body: [comp],
          md: 6
        }))
      };
    } else {
      // Simple layout: vertical stack
      pageSchema.body = componentSchemas;
    }

    return pageSchema;
  }

  /**
   * Assemble page schema with tabs
   * @param layout - Layout mode
   * @param title - Page title
   * @param tabs - Array of tab configurations with rendered components
   */
  assemblePageWithTabs(layout: LayoutMode, title: string, tabs: RenderedTab[]): AmisSchema {
    // Single tab: no tabs component needed
    if (tabs.length === 1) {
      return this.assemblePage(layout, title, tabs[0].renderedComponents);
    }

    // Multiple tabs
    const pageSchema: AmisSchema = {
      type: 'container',
      body: {
        type: 'tabs',
        tabs: tabs.map(tab => ({
          title: tab.title,
          body: layout === 'dashboard' || layout === 'grid'
            ? {
                type: 'grid',
                columns: tab.renderedComponents.map(comp => ({
                  body: [comp],
                  md: 6
                }))
              }
            : tab.renderedComponents
        }))
      }
    };

    return pageSchema;
  }

  /**
   * Get the templates directory path
   */
  getTemplatesDir(): string {
    return this.templatesDir;
  }
}

/**
 * Create a renderer with default templates
 */
export function createRenderer(templatesDir?: string): TemplateRenderer {
  const dir = templatesDir || path.join(__dirname, '../templates');
  return new TemplateRenderer({ templatesDir: dir });
}

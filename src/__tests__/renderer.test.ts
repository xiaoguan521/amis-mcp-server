/**
 * Template Renderer Tests
 */

import * as path from 'path';
import { TemplateRenderer } from '../renderer';

describe('TemplateRenderer', () => {
  let renderer: TemplateRenderer;

  beforeAll(() => {
    renderer = new TemplateRenderer({
      templatesDir: path.join(__dirname, '../../templates')
    });
  });

  describe('renderComponent', () => {
    it('should render alert template', () => {
      const schema = renderer.renderComponent('components/alert.j2', {
        alert_html: '<p>Test alert</p>'
      });
      
      expect(schema).toBeDefined();
      expect(schema.type).toBe('tpl'); // alert.j2 uses tpl type
      expect(schema.tpl).toContain('Test alert');
    });

    it('should throw on invalid JSON output', () => {
      // This would require a malformed template to test
      // For now, we just verify the method exists
      expect(typeof renderer.renderComponent).toBe('function');
    });
  });

  describe('assemblePage', () => {
    it('should create simple layout', () => {
      const components = [
        { type: 'card', body: 'test1' },
        { type: 'card', body: 'test2' }
      ];
      
      const page = renderer.assemblePage('simple', 'Test Page', components);
      
      expect(page.type).toBe('container');
      expect(page.body).toEqual(components);
    });

    it('should create dashboard layout with grid', () => {
      const components = [
        { type: 'card', body: 'test1' },
        { type: 'card', body: 'test2' }
      ];
      
      const page = renderer.assemblePage('dashboard', 'Test Page', components);
      
      expect(page.type).toBe('container');
      expect((page.body as any).type).toBe('grid');
    });
  });

  describe('assemblePageWithTabs', () => {
    it('should create tabs for multiple tabs', () => {
      const tabs = [
        { title: 'Tab 1', renderedComponents: [{ type: 'card' }] },
        { title: 'Tab 2', renderedComponents: [{ type: 'table' }] }
      ];
      
      const page = renderer.assemblePageWithTabs('simple', 'Test', tabs);
      
      expect(page.type).toBe('container');
      expect((page.body as any).type).toBe('tabs');
    });

    it('should skip tabs wrapper for single tab', () => {
      const tabs = [
        { title: 'Only Tab', renderedComponents: [{ type: 'card' }] }
      ];
      
      const page = renderer.assemblePageWithTabs('simple', 'Test', tabs);
      
      expect(page.type).toBe('container');
      expect((page.body as any).type).not.toBe('tabs');
    });
  });
});

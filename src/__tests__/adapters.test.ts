/**
 * Chart Adapters Tests
 */

import { adapters, getAdapterByType } from '../adapters';

describe('Chart Adapters', () => {
  describe('getPieAdapter', () => {
    it('should return valid adapter code', () => {
      const adapter = adapters.pie();
      expect(adapter).toContain('payload.data');
      expect(adapter).toContain('series');
      expect(adapter).toContain('radius');
    });
  });

  describe('getBarAdapter', () => {
    it('should return valid adapter code', () => {
      const adapter = adapters.bar();
      expect(adapter).toContain(".type = 'bar'");
      expect(adapter).toContain('borderRadius');
    });
  });

  describe('getLineAdapter', () => {
    it('should return adapter with smooth option', () => {
      const adapter = adapters.line({ smooth: true });
      expect(adapter).toContain('smooth = true');
    });

    it('should include area style when showArea is true', () => {
      const adapter = adapters.line({ showArea: true });
      expect(adapter).toContain('areaStyle');
    });
  });

  describe('getAdapterByType', () => {
    it('should return correct adapter for each chart type', () => {
      const types = ['pie', 'bar', 'line', 'funnel', 'radar', 'gauge'] as const;
      
      types.forEach(type => {
        const adapter = getAdapterByType(type);
        expect(adapter).toBeTruthy();
        expect(adapter).toContain('payload');
      });
    });

    it('should return default adapter for unknown type', () => {
      const adapter = getAdapterByType('unknown' as any);
      expect(adapter).toBe('return payload;');
    });
  });
});

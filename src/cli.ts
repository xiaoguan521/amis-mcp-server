#!/usr/bin/env node
/**
 * CLI entry point for standalone MCP server
 * 
 * Usage:
 *   npx @xiaochen1649/amis-mcp-server --db ./database.sqlite
 *   npx @xiaochen1649/amis-mcp-server --demo
 */

import { AmisMcpServer } from './server';
import { createRenderer } from './renderer';
import type { ComponentStore, ComponentDefinition } from './types';

// Parse command line arguments
const args = process.argv.slice(2);
const dbPath = args.find((_, i) => args[i - 1] === '--db');
const isDemo = args.includes('--demo');

// Demo component store (in-memory)
class DemoComponentStore implements ComponentStore {
  private components: ComponentDefinition[] = [
    {
      component_id: 'alert',
      component_name: 'Alert Component',
      description: 'Display alert messages',
      template_path: 'components/alert.j2',
      params_schema: {
        type: 'object',
        properties: {
          level: { type: 'string', enum: ['info', 'warning', 'danger', 'success'] },
          message: { type: 'string' }
        }
      },
      default_params: { level: 'info', message: 'Hello World' },
      is_active: true
    },
    {
      component_id: 'stats_cards',
      component_name: 'Stats Cards',
      description: 'Display statistics cards',
      template_path: 'components/stats_cards.j2',
      params_schema: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          api: { type: 'string' }
        }
      },
      default_params: { title: 'Statistics', api: '/api/stats' },
      is_active: true
    }
  ];

  async getActiveComponents(): Promise<ComponentDefinition[]> {
    return this.components.filter(c => c.is_active);
  }

  async getComponentsByIds(ids: string[]): Promise<ComponentDefinition[]> {
    return this.components.filter(c => ids.includes(c.component_id));
  }
}

// SQLite component store
class SqliteComponentStore implements ComponentStore {
  private db: any;

  constructor(dbPath: string) {
    // Dynamic import sqlite3
    const sqlite3 = require('sqlite3').verbose();
    this.db = new sqlite3.Database(dbPath);
  }

  async getActiveComponents(): Promise<ComponentDefinition[]> {
    return new Promise((resolve, reject) => {
      this.db.all(
        'SELECT * FROM sys_components WHERE is_active = 1',
        (err: Error | null, rows: ComponentDefinition[]) => {
          if (err) reject(err);
          else resolve(rows.map(this.parseRow));
        }
      );
    });
  }

  async getComponentsByIds(ids: string[]): Promise<ComponentDefinition[]> {
    const placeholders = ids.map(() => '?').join(',');
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT * FROM sys_components WHERE component_id IN (${placeholders}) AND is_active = 1`,
        ids,
        (err: Error | null, rows: ComponentDefinition[]) => {
          if (err) reject(err);
          else resolve(rows.map(this.parseRow));
        }
      );
    });
  }

  private parseRow(row: any): ComponentDefinition {
    return {
      ...row,
      params_schema: typeof row.params_schema === 'string' 
        ? JSON.parse(row.params_schema) 
        : row.params_schema,
      default_params: typeof row.default_params === 'string'
        ? JSON.parse(row.default_params)
        : row.default_params
    };
  }
}

async function main() {
  let store: ComponentStore;

  if (isDemo) {
    console.error('[MCP] Starting in demo mode (in-memory components)');
    store = new DemoComponentStore();
  } else if (dbPath) {
    console.error(`[MCP] Using database: ${dbPath}`);
    store = new SqliteComponentStore(dbPath);
  } else {
    console.error('Usage:');
    console.error('  npx @xiaochen1649/amis-mcp-server --db ./database.sqlite');
    console.error('  npx @xiaochen1649/amis-mcp-server --demo');
    process.exit(1);
  }

  const server = new AmisMcpServer({
    name: 'amis-mcp-server',
    version: '0.2.0',
    renderer: createRenderer(),
    componentStore: store,
    logger: (msg) => console.error(`[MCP] ${msg}`)
  });

  await server.start();
}

main().catch(err => {
  console.error('[MCP] Fatal error:', err);
  process.exit(1);
});

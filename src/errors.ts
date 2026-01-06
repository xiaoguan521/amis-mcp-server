/**
 * MCP Error Handling Utilities
 */

import { ErrorCodes, ErrorCode, McpContentResponse } from './types';

export { ErrorCodes };

/**
 * Create an MCP error response
 * @param errorType - Error type from ErrorCodes
 * @param detail - Additional error details
 */
export function createErrorResponse(errorType: ErrorCode, detail = ''): McpContentResponse {
  const errorMessage = detail
    ? `[${errorType.code}] ${errorType.message}: ${detail}`
    : `[${errorType.code}] ${errorType.message}`;

  return {
    content: [{
      type: 'text',
      text: errorMessage
    }],
    isError: true
  };
}

/**
 * Create an MCP success response
 * @param data - Response data
 * @param pretty - Whether to format JSON output
 */
export function createSuccessResponse(data: unknown, pretty = true): McpContentResponse {
  const text = typeof data === 'string'
    ? data
    : JSON.stringify(data, null, pretty ? 2 : 0);

  return {
    content: [{
      type: 'text',
      text
    }]
  };
}

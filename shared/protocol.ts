/**
 * Request sent from the server to a plugin asking it to invoke a specific tool.
 * @param id Correlation ID, uuid v4
 * @param tool Name of the tool being invoked
 * @param params Object containing the tool's input parameters
 */
export interface InvokeMsg {
  /** Correlation ID, uuid v4 */
  id: string;
  /** Name of the tool being invoked */
  tool: string;
  /** Object containing the tool's input parameters */
  params: object;
}

/**
 * Successful response sent from a plugin back to the server after completing a tool invocation.
 * @param id Correlation ID, uuid v4
 * @param ok Indicates success; always true
 * @param result Payload produced by the tool
 * @param meta.duration_ms Execution time in milliseconds
 */
export interface SuccessResultMsg {
  /** Correlation ID, uuid v4 */
  id: string;
  /** Indicates success; always true */
  ok: true;
  /** Payload produced by the tool */
  result: object;
  meta?: {
    /** Execution time in milliseconds */
    duration_ms: number
  };
}

/**
 * Error response sent from a plugin when a tool invocation fails.
 * @param id Correlation ID, uuid v4
 * @param ok Indicates failure; always false
 * @param error.code Error classification:
 * - BAD_REQUEST: Request was malformed or invalid
 * - NOT_FOUND: Referenced resource does not exist
 * - FORBIDDEN: Caller lacks permission to perform the action
 * - QUEUE_FULL: Server or plugin queue is full; retry later
 * - TIMEOUT: Tool execution exceeded the allotted time
 * - OFFLINE: Dependency or service was unreachable
 * - INTERNAL: Unexpected error occurred
 * - NOT_IMPLEMENTED: Tool exists but is not implemented
 * @param error.message Human-readable description of the failure
 * @param error.details Optional structured data providing additional context
 * @param meta.duration_ms Execution time in milliseconds
 */
export interface ErrorResultMsg {
  /** Correlation ID, uuid v4 */
  id:string;
  /** Indicates failure; always false */
  ok: false;
  error: {
      /** Error classification as described above */
      code: 'BAD_REQUEST' | 'NOT_FOUND' | 'FORBIDDEN' | 'QUEUE_FULL' | 'TIMEOUT' | 'OFFLINE' | 'INTERNAL' | 'NOT_IMPLEMENTED';
      /** Human-readable description of the failure */
      message: string;
      /** Optional structured data providing additional context */
      details?: any;
  };
  meta?: { 
    /** Execution time in milliseconds */
    duration_ms: number 
  };
}

export type ResultMsg = SuccessResultMsg | ErrorResultMsg;

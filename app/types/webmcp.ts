export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, { type: string; description?: string }>;
    required?: string[];
  };
  execute: (input: Record<string, unknown>) => Promise<unknown>;
}

export interface NavigatorModelContext {
  registerTool?: (tool: WebMcpToolDefinition) => void;
  provideContext?: (context: { tools: WebMcpToolDefinition[] }) => void;
}

declare global {
  interface Navigator {
    modelContext?: NavigatorModelContext;
  }
}

export {};

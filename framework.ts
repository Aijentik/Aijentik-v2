export interface ConnectorAuth {
  accessToken: string;
  refreshToken?: string;
  instanceUrl?: string;
  expiresAt?: number;
}

export interface Connector {
  name: string;
  client(auth: ConnectorAuth): any;
}

export interface ActionContext {
  tenantId: string;
  agentId: string;
  auth: ConnectorAuth;
}

export type ConnectorAction = (ctx: ActionContext, input: Record<string, any>) => Promise<any>;

export class IntegrationRegistry {
  private actions = new Map<string, ConnectorAction>();
  register(name: string, action: ConnectorAction) {
    this.actions.set(name, action);
  }
  get(name: string) {
    const a = this.actions.get(name);
    if (!a) throw new Error(`Unknown integration action: ${name}`);
    return a;
  }
}
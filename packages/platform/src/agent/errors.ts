export class AgentUnavailableError extends Error {
  constructor() {
    super("The model call failed.");
    this.name = "AgentUnavailableError";
  }
}

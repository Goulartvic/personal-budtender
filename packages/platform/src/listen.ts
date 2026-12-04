import { modelSetupError, type ModelEnv } from "./llm/openai.js";

export function startApi(options: {
  env: ModelEnv & { PORT?: string };
  listen: (port: number) => void;
}): void {
  const problem = modelSetupError(options.env);
  if (problem) throw new Error(problem);
  const port = options.env.PORT === undefined || options.env.PORT === "" ? 3000 : Number(options.env.PORT);
  options.listen(port);
}

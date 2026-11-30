export function startApi(options: {
  env: { OPENAI_API_KEY?: string; PORT?: string };
  listen: (port: number) => void;
}): void {
  if (!options.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required.");
  }
  const port = options.env.PORT === undefined || options.env.PORT === "" ? 3000 : Number(options.env.PORT);
  options.listen(port);
}

import type { Server, ServerResponse } from "node:http";
export async function closeServices(
  server: Server,
  streams: Set<ServerResponse>,
  releaseList: () => void,
) {
  releaseList();
  for (const response of streams) response.end();
  await new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
    // Stop accepting connections before destroying existing ones.
    server.closeAllConnections();
  });
}

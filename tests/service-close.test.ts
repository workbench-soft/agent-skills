import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { closeServices } from "../a11y/service-close.ts";

test("service shutdown stops accepting connections before forcing them closed", async (t) => {
  const server = createServer();
  t.after(() => {
    if (server.listening) server.close();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  const closeConnections = server.closeAllConnections.bind(server);
  const listeningAtClose: boolean[] = [];
  server.closeAllConnections = () => {
    listeningAtClose.push(server.listening);
    closeConnections();
  };
  let released = false;

  await closeServices(server, new Set(), () => {
    released = true;
  });

  assert.equal(released, true);
  assert.deepEqual(listeningAtClose, [false]);
  assert.equal(server.listening, false);
});

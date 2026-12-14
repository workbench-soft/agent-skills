import assert from "node:assert/strict";
import { createServer, IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { test } from "node:test";
import { closeServices } from "../a11y/service-close.ts";

test("service shutdown drains streams before forcing connections closed", async (t) => {
  const server = createServer();
  t.after(() => {
    if (server.listening) server.close();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));

  const streams = new Set([
    new ServerResponse(new IncomingMessage(new Socket())),
    new ServerResponse(new IncomingMessage(new Socket())),
  ]);
  const closeConnections = server.closeAllConnections.bind(server);
  const listeningAtClose: boolean[] = [];
  let released = false;
  server.closeAllConnections = () => {
    assert.equal(released, true);
    assert.ok([...streams].every((response) => response.writableEnded));
    listeningAtClose.push(server.listening);
    closeConnections();
  };

  await closeServices(server, streams, () => {
    assert.ok([...streams].every((response) => !response.writableEnded));
    released = true;
  });

  assert.equal(released, true);
  assert.ok([...streams].every((response) => response.writableEnded));
  assert.deepEqual(listeningAtClose, [false]);
  assert.equal(server.listening, false);
});

import { WebSocket as RPC } from "libaria2-ts";
import { log, wait, timeout } from "./utils";

export async function createAria2({
  host,
  port,
}: {
  host: string;
  port: number;
}) {
  await wait(500); // FIXME:
  const rpc = new RPC.Client({
    host,
    port,
  });
  const version = await Promise.race([rpc.getVersion(), timeout(3000)]);

  function shutdown() {
    return rpc.shutdown();
  }

  async function* doStreaming(gid: string) {
    while (true) {
      const status = await rpc.tellStatus(gid);
      if (status.status == "complete") {
        break;
      }
      if (status.status == "paused") {
        await rpc.unpause(gid);
        continue;
      }
      if (status.status == "error") {
        const errorDetail =
          status.errorMessage ||
          (status.errorCode
            ? `Error Code ${status.errorCode}`
            : "Unknown aria2 error");
        throw new Error(
          `Download failed: ${errorDetail}\n\nPlease reopen the launcher to try again.`
        );
      }
      if (status.totalLength == BigInt(0)) {
        continue;
      }
      yield status;
      await wait(100);
    }
  }

  async function* doStreamingDownload(options: {
    uri: string;
    absDst: string;
    checksum?: string;
  }) {
    const gid = await rpc.addUri(options.uri, {
      "max-connection-per-server": 16,
      out: options.absDst,
      continue: true,
      "allow-overwrite": true,
      ...(options.checksum ? { checksum: options.checksum } : {}),
    });
    return yield* doStreaming(gid);
  }

  return {
    version,
    shutdown,
    doStreamingDownload,
  };
}

export type Aria2 = ReturnType<typeof createAria2> extends Promise<infer T>
  ? T
  : never;

export async function createAria2Retry({
  host,
  port,
}: {
  host: string;
  port: number;
}): Promise<Aria2> {
  for (let i = 0; i < 30; i++) {
    try {
      return await createAria2({ host, port });
    } catch (e) {
      await log("Fail to create aria2 rpc, retrying... " + e);
    }
  }
  throw new Error("Fail to create aria2 rpc");
}

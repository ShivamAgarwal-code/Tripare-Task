import { Worker, NativeConnection } from "@temporalio/worker";
import * as activities from "./activities";
import path from "path";

async function runWorker() {
  const temporalAddress =
    process.env.TEMPORAL_ADDRESS || "localhost:7233";

  const connection = await NativeConnection.connect({
    address: temporalAddress,
  });

  const worker = await Worker.create({
    connection,
    namespace: "default",
    taskQueue: "hotel-comparison",
    workflowsPath: require.resolve("./workflows"),
    activities,
  });

  console.log("Temporal worker started");
  await worker.run();
}

runWorker().catch((err) => {
  console.error("Worker failed to start:", err);
  process.exit(1);
});

import { createApp } from "./app.ts";
import { env } from "./config/env.ts";
import { logger } from "./utils/logger.ts";
import { connect, disconnect } from "./utils/prisma.ts";

async function start() {
    try{
    await connect();
   const server = createApp().listen(env.PORT, () => {
    logger.info(`Server is running on port ${env.PORT} [${env.NODE_ENV}]`);
    });
    function shutDown(){
        server.close(async  () => {
            await disconnect();
            console.log("Server is shutting down");
            process.exit(0);
        });
    };

    process.on("SIGTERM", shutDown);
    process.on("SIGINT", shutDown);
    } catch(err){
        console.log("Failed to start server", err);
        process.exit(1);
    }

}
start();
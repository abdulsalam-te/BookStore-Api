import app from "./app.ts";
import { connect, disconnect } from "./utils/prisma.ts";

const PORT = 3000
async function start() {
    try{
    await connect();
   const server = app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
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
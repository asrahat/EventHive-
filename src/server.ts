import app from "./app.js";
import { initDB } from "./config/db.js";
import config from "./config/env.js";

const main = async () => {
 
    await initDB();
    app.listen(config.port, () => {
      console.log(`EventHive server listening on port ${config.port}`);
    });
 
};

main();
import "dotenv/config";
import { app, logger } from "./app.js";

const port = Number(process.env.PORT || 4000);
app.listen(port, () => logger.info({ port }, "Onboarding reviewer backend listening"));

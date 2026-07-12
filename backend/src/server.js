import app from "./app.js"
import config from "./shared/config/app.config.js"
if (process.env.NODE_ENV !== "test") {
  app.listen(config.port, () =>
    console.log("Server is running on port " + config.port),
  )
}

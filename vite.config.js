import react from "@vitejs/plugin-react";
import fs from "fs";
import path from "path";
import { defineConfig } from "vite";

// Serves the two CSV files from the project root via the dev server
// without exposing every file in the directory.
const csvMiddleware = {
  name: "serve-csv",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const CSV = ["/ventas-bloom-fitness.csv", "/gastos-bloom-fitness.csv"];
      if (CSV.includes(req.url)) {
        const filePath = path.join(process.cwd(), req.url.slice(1));
        if (fs.existsSync(filePath)) {
          res.setHeader("Content-Type", "text/csv; charset=utf-8");
          fs.createReadStream(filePath).pipe(res);
          return;
        }
      }
      next();
    });
  },
  // Also make CSVs available in production build output
  generateBundle() {
    for (const name of [
      "ventas-bloom-fitness.csv",
      "gastos-bloom-fitness.csv",
    ]) {
      const src = path.join(process.cwd(), name);
      if (fs.existsSync(src)) {
        this.emitFile({
          type: "asset",
          fileName: name,
          source: fs.readFileSync(src),
        });
      }
    }
  },
};

export default defineConfig({
  base: "/bloom-fitness-business-overview/",
  plugins: [react(), csvMiddleware],
});

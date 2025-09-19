import path from "node:path";
import fs from "node:fs/promises";
export async function serveStatic(req, res, baseDir) {
    let filePath;
    // Determine the file path based on the request URL
    if (req.url === "/" || req.url === "/index.html") {
        filePath = path.join(baseDir, "public", "index.html");
    }
    else if (req.url === "/styles.css") {
        filePath = path.join(baseDir, "public", "styles.css");
    }
    else if (req.url === "/script.js") {
        // Prefer compiled client JS from dist if available
        const distScript = path.join(baseDir, "dist", "public", "script.js");
        const publicScript = path.join(baseDir, "public", "script.js");
        try {
            await fs.access(distScript);
            filePath = distScript;
        }
        catch {
            filePath = publicScript;
        }
    }
    else if (req.url.startsWith("/assets/")) {
        // Handle assets folder
        filePath = path.join(baseDir, "public", req.url);
    }
    else {
        // For any other route, serve index.html (for SPA routing)
        filePath = path.join(baseDir, "public", "index.html");
    }
    try {
        const content = await fs.readFile(filePath);
        // Set appropriate Content-Type based on file extension
        const ext = path.extname(filePath);
        let contentType = "text/html";
        switch (ext) {
            case ".css":
                contentType = "text/css";
                break;
            case ".js":
                contentType = "application/javascript";
                break;
            case ".html":
                contentType = "text/html";
                break;
            case ".png":
                contentType = "image/png";
                break;
            case ".jpg":
            case ".jpeg":
                contentType = "image/jpeg";
                break;
            case ".gif":
                contentType = "image/gif";
                break;
            case ".svg":
                contentType = "image/svg+xml";
                break;
            case ".ico":
                contentType = "image/x-icon";
                break;
        }
        res.statusCode = 200;
        res.setHeader("Content-Type", contentType);
        res.end(content);
    }
    catch (err) {
        console.log("Error serving static file:", err);
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html");
        res.end("<h1>404 - File Not Found</h1>");
    }
}
//# sourceMappingURL=serveStatic.js.map
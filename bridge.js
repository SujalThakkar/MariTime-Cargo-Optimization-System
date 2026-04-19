const http = require('http');
const { exec } = require('child_process');
const url = require('url');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    if (pathname === '/run') {
        const algo = parsedUrl.query.algo;
        const arg1 = parsedUrl.query.arg1 || "";
        const arg2 = parsedUrl.query.arg2 || "";

        // Command to run the compiled C binary (assumed name: backend.exe)
        const cmd = `backend_c\\backend.exe ${algo} ${arg1} ${arg2}`;

        exec(cmd, (error, stdout, stderr) => {
            if (error) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: "Compilation required or binary missing", details: stderr }));
                return;
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(stdout);
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`C Bridge Server running at http://localhost:${PORT}`);
    console.log(`To use: Compile C files into backend.exe in the backend_c folder.`);
});

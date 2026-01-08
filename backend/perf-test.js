const autocannon = require('autocannon');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const PORT = 5004;
const DURATION = 10; // seconds

console.log('Starting server...');
const serverProcess = spawn('node', ['server.js'], {
    cwd: __dirname,
    stdio: 'inherit',
    env: { ...process.env, PORT: PORT }
});

const waitForServer = async () => {
    for (let i = 0; i < 20; i++) {
        try {
            await new Promise((resolve, reject) => {
                const req = http.get(`http://localhost:${PORT}`, (res) => {
                    if (res.statusCode === 200) resolve();
                    else reject();
                });
                req.on('error', reject);
                req.end();
            });
            return true;
        } catch (e) {
            await new Promise(r => setTimeout(r, 1000));
        }
    }
    return false;
};

const runTest = async () => {
    const ready = await waitForServer();
    if (!ready) {
        console.error('Server failed to start');
        serverProcess.kill();
        process.exit(1);
    }

    console.log('Server is ready. Starting load test...');

    const instance = autocannon({
        url: `http://localhost:${PORT}/api/bookings/provinces`,
        connections: 10,
        pipelining: 1,
        duration: DURATION
    }, (err, result) => {
        if (err) {
            console.error(err);
        } else {
            console.log('Test complete. Generating report...');
            generateReport(result);
        }

        console.log('Stopping server...');
        serverProcess.kill();
        process.exit(0);
    });

    autocannon.track(instance, { renderProgressBar: true });
};

const generateReport = (result) => {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <title>Performance Test Report</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        body { font-family: sans-serif; padding: 20px; }
        .container { max-width: 800px; margin: 0 auto; }
        .stats { margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Performance Test Results</h1>
        <div class="stats">
            <p><strong>URL:</strong> ${result.url}</p>
            <p><strong>Duration:</strong> ${result.duration}s</p>
            <p><strong>Connections:</strong> ${result.connections}</p>
            <p><strong>Total Requests:</strong> ${result.requests.total}</p>
            <p><strong>Average Latency:</strong> ${result.latency.average}ms</p>
            <p><strong>Requests/Sec:</strong> ${result.requests.average}</p>
        </div>
        <canvas id="latencyChart"></canvas>
    </div>

    <script>
        const ctx = document.getElementById('latencyChart').getContext('2d');
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Min', 'p50', 'p75', 'p90', 'p99', 'Max'],
                datasets: [{
                    label: 'Latency (ms)',
                    data: [
                        ${result.latency.min},
                        ${result.latency.p50},
                        ${result.latency.p75},
                        ${result.latency.p90},
                        ${result.latency.p99},
                        ${result.latency.max}
                    ],
                    backgroundColor: 'rgba(54, 162, 235, 0.5)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Milliseconds' }
                    }
                }
            }
        });
    </script>
</body>
</html>
    `;

    fs.writeFileSync(path.join(__dirname, 'performance-report.html'), html);
    console.log('Report generated: performance-report.html');
};

runTest();

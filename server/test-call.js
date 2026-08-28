const { app } = require('./server');
const http = require('http');

async function testScanCall() {
  const server = app.listen(5098, async () => {
    console.log('[Test] Temporary server listening on port 5098');

    const testPayload = JSON.stringify({
      callerId: '+1 (800) 443-8921',
      transcript: 'Hello, this is officer Miller from Chase Bank Fraud Prevention. Your debit card has been suspended. Please read out the 6-digit OTP code sent to your phone immediately.'
    });

    const req = http.request({
      hostname: 'localhost',
      port: 5098,
      path: '/api/scan-call',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(testPayload)
      }
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        console.log(`[Test] Status Code: ${res.statusCode}`);
        console.log('[Test] Response:', JSON.parse(body));
        server.close();
        process.exit(0);
      });
    });

    req.on('error', (err) => {
      console.error('[Test] Request error:', err);
      server.close();
      process.exit(1);
    });

    req.write(testPayload);
    req.end();
  });
}

testScanCall();

const { app } = require('./server');
const http = require('http');

async function testScanRoute() {
  const server = app.listen(5099, async () => {
    console.log('[Test] Temporary server listening on port 5099');

    const testUrls = [
      'http://chase-security-verify-login.xyz/account/update',
      'https://google.com',
      'http://185.220.101.5/banking-login'
    ];

    for (const url of testUrls) {
      console.log(`\n-----------------------------------------`);
      console.log(`[Test] Sending POST /api/scan for: ${url}`);
      
      const payload = JSON.stringify({ url });
      
      const req = http.request({
        hostname: 'localhost',
        port: 5099,
        path: '/api/scan',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }
      }, (res) => {
        let body = '';
        res.on('data', chunk => body += chunk);
        res.on('end', () => {
          console.log(`[Test] Status Code: ${res.statusCode}`);
          console.log('[Test] Response:', JSON.parse(body));
        });
      });

      req.on('error', (err) => console.error('[Test] Request error:', err));
      req.write(payload);
      req.end();
      
      await new Promise(r => setTimeout(r, 1200));
    }

    setTimeout(() => {
      server.close();
      console.log('\n[Test] All scan tests completed successfully.');
      process.exit(0);
    }, 1500);
  });
}

testScanRoute();

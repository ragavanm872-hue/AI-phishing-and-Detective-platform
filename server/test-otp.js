const { app } = require('./server');
const http = require('http');

async function testOtpAuthFlow() {
  const server = app.listen(5097, async () => {
    console.log('[Test] Temporary server listening on port 5097');

    const testEmail = 'operator-test@phishshield.io';
    const testPassword = 'SecurePassword123!';

    // Helper request
    function post(path, data) {
      return new Promise((resolve, reject) => {
        const payload = JSON.stringify(data);
        const req = http.request({
          hostname: 'localhost',
          port: 5097,
          path,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload)
          }
        }, (res) => {
          let body = '';
          res.on('data', chunk => body += chunk);
          res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(body) }));
        });
        req.on('error', reject);
        req.write(payload);
        req.end();
      });
    }

    try {
      console.log('\n--- 1. Registering test user ---');
      const reg = await post('/api/auth/register', { email: testEmail, password: testPassword });
      console.log('Register response:', reg);

      console.log('\n--- 2. Step 1: Login with Email & Password (Triggers Dynamic OTP) ---');
      const loginStep1 = await post('/api/auth/login', { email: testEmail, password: testPassword });
      console.log('Login Step 1 response:', loginStep1);

      const dynamicOtp = loginStep1.data.previewOtp;
      console.log(`\n--- 3. Step 2: Verifying Dynamic OTP [ ${dynamicOtp} ] ---`);
      const verifyRes = await post('/api/auth/verify-login-otp', {
        email: testEmail,
        password: testPassword,
        otp: dynamicOtp
      });
      console.log('Login Step 2 (2FA OTP verification) response:', verifyRes);

      if (verifyRes.data.token) {
        console.log('\n✅ 2FA DYNAMIC EMAIL OTP AUTHENTICATION COMPLETED SUCCESSFULLY! JWT ISSUED.');
      }

    } catch (err) {
      console.error('Test error:', err);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

testOtpAuthFlow();

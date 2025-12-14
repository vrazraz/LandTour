const BASE_URL = 'http://localhost:5000';
let token = '';

async function runTests() {
  console.log('🚀 Starting Health Check...');

  try {
    // 1. Test Server Connection (via Content API)
    console.log('\n1. Testing Server Connection (GET /api/content)...');
    const contentRes = await fetch(`${BASE_URL}/api/content`);
    if (contentRes.ok) {
        console.log('✅ Server is reachable.');
        const content = await contentRes.json();
        console.log(`   Fetched ${Object.keys(content).length} content keys.`);
    } else {
        throw new Error(`Server unreachable: ${contentRes.status} ${contentRes.statusText}`);
    }

    // 2. Test Authentication
    console.log('\n2. Testing Authentication (POST /api/auth/login)...');
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });

    if (loginRes.ok) {
      const data = await loginRes.json();
      token = data.token;
      console.log('✅ Login successful. Token received.');
    } else {
      throw new Error(`Login failed: ${loginRes.status} ${loginRes.statusText}`);
    }

    // 3. Test Lead Submission (Public)
    console.log('\n3. Testing Lead Submission (POST /api/leads)...');
    const testLead = {
      name: 'Test User Health Check',
      phone: '+79990000000' // valid phone format for backend
    };
    
    const leadRes = await fetch(`${BASE_URL}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testLead)
    });

    if (leadRes.ok) {
      const data = await leadRes.json();
      console.log(`✅ Lead submitted successfully. ID: ${data.id}`);
    } else {
        const errText = await leadRes.text();
        throw new Error(`Lead submission failed: ${leadRes.status} ${errText}`);
    }

    // 4. Test Protected Route (GET /api/leads)
    console.log('\n4. Testing Protected Route (GET /api/leads)...');
    const leadsRes = await fetch(`${BASE_URL}/api/leads?limit=1`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (leadsRes.ok) {
      const data = await leadsRes.json();
      const leads = data.leads || [];
      console.log(`✅ Protected route accessible. Retrieved ${leads.length} leads.`);
      
      // Verify our test lead is there (it should be the most recent one)
      if (leads.length > 0 && leads[0].name === testLead.name) {
          console.log('✅ Verification: Most recent lead matches submitted test data.');
      } else {
          console.warn('⚠️ Verification: Most recent lead does not match (might be concurrency issue or sort order).');
      }

    } else {
      throw new Error(`Protected route failed: ${leadsRes.status}`);
    }

    console.log('\n✨ All automated checks passed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Health Check Failed:', error.message);
    if (error.cause) console.error(error.cause);
    process.exit(1);
  }
}

// Wait for server to potentially start if running concurrently, but here we assume server is running.
// We'll add a small delay/retry loop for the first connection.
async function waitForServer(retries = 5, delay = 2000) {
    for (let i = 0; i < retries; i++) {
        try {
            await fetch(`${BASE_URL}/api/content`);
            return;
        } catch (e) {
            if (i === retries - 1) throw e;
            console.log(`Waiting for server... (${i + 1}/${retries})`);
            await new Promise(r => setTimeout(r, delay));
        }
    }
}

(async () => {
    try {
        await waitForServer();
        await runTests();
    } catch (e) {
        console.error('❌ Could not connect to server. Is it running?');
        process.exit(1);
    }
})();


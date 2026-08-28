const db = require('./firebase');

async function runTest() {
  try {
    const testDoc = {
      url: "http://example-phishing-test.com",
      status: "phishing",
      timestamp: new Date()
    };

    console.log("[Firestore] Writing test document to 'scans' collection...");
    const docRef = await db.collection("scans").add(testDoc);
    console.log(`[Firestore] SUCCESS: Document written with ID: ${docRef.id}`);
    console.log("[Firestore] Document Data:", testDoc);
    process.exit(0);
  } catch (error) {
    console.error("[Firestore] ERROR writing document:", error);
    process.exit(1);
  }
}

runTest();

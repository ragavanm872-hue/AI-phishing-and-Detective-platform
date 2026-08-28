// Firebase SDK Admin Mock / Setup Layer
require('dotenv').config();

console.log('[Firebase] Initializing Firebase Admin Mock Layer...');

const dbMock = {
  notifications: [],
  collection(name) {
    return {
      doc(id) {
        return {
          set(data) {
            console.log(`[Firebase Firestore Mock] Set document in ${name}/${id || 'auto-id'}:`, data);
            if (name === 'notifications') {
              dbMock.notifications.push({ id: id || Math.random().toString(), ...data, timestamp: new Date() });
            }
            return Promise.resolve();
          }
        };
      },
      add(data) {
        console.log(`[Firebase Firestore Mock] Add document to ${name}:`, data);
        const docId = Math.random().toString(36).substring(7);
        if (name === 'notifications') {
          dbMock.notifications.push({ id: docId, ...data, timestamp: new Date() });
        }
        return Promise.resolve({ id: docId });
      }
    };
  }
};

const adminMock = {
  initializeApp() {
    console.log('[Firebase] Admin SDK Initialized (Mock Mode)');
  },
  firestore() {
    return dbMock;
  },
  messaging() {
    return {
      send(message) {
        console.log('[Firebase Messaging Mock] Sent cloud message:', message);
        return Promise.resolve('mock-message-id');
      }
    };
  }
};

module.exports = adminMock;

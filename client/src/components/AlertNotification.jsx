import React, { useEffect, useState } from "react";

const AlertNotification = () => {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    let socket;
    try {
      socket = new WebSocket("ws://localhost:5000");
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.type === 'THREAT_ALERT') {
            setAlerts((prev) => [data, ...prev.slice(0, 4)]);
          }
        } catch (e) {}
      };
      socket.onerror = () => {};
    } catch (e) {}

    return () => {
      if (socket && (socket.readyState === 0 || socket.readyState === 1)) {
        socket.close();
      }
    };
  }, []);

  if (alerts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '20px',
      right: '20px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    }}>
      {alerts.map((alert, idx) => (
        <div key={idx} style={{
          backgroundColor: '#1e293b',
          border: '1px solid #ef4444',
          color: '#fca5a5',
          padding: '12px 16px',
          borderRadius: '8px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          fontSize: '13px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span>🚨</span>
          <div>
            <strong>Threat Intercepted:</strong> {alert.data?.classification || 'High Risk'} ({alert.data?.score || 85}/100)
          </div>
          <button 
            onClick={() => setAlerts(prev => prev.filter((_, i) => i !== idx))}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', marginLeft: '8px' }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
};

export default AlertNotification;

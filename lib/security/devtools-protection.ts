// Developer Tools Protection
// Note: These are deterrents, not foolproof security measures

let devToolsOpen = false;
let devToolsOpenTime = 0;

export const initDevToolsProtection = () => {
  if (typeof window === 'undefined') return;
  
  // Method 1: Console size detection
  const detectDevTools = () => {
    const startTime = performance.now();
    debugger; // This will pause if dev tools are open
    const endTime = performance.now();
    
    if (endTime - startTime > 100) {
      if (!devToolsOpen) {
        devToolsOpen = true;
        devToolsOpenTime = Date.now();
        handleDevToolsDetected();
      }
    } else {
      devToolsOpen = false;
    }
  };

  // Method 2: Window size detection
  const detectDevToolsBySize = () => {
    const threshold = 160;
    const widthDiff = window.outerWidth - window.innerWidth;
    const heightDiff = window.outerHeight - window.innerHeight;
    
    if (widthDiff > threshold || heightDiff > threshold) {
      if (!devToolsOpen) {
        devToolsOpen = true;
        handleDevToolsDetected();
      }
    }
  };

  // Method 3: Console detection
  const detectConsole = () => {
    let startTime = performance.now();
    console.profile();
    console.profileEnd();
    let endTime = performance.now();
    
    if (endTime - startTime > 0.5) {
      if (!devToolsOpen) {
        devToolsOpen = true;
        handleDevToolsDetected();
      }
    }
  };

  const handleDevToolsDetected = () => {
    // Show warning message
    console.clear();
    
    // Style the warning
    const style = `
      color: #ff4444; 
      font-size: 50px; 
      font-weight: bold; 
      text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
    `;
    
    const warningStyle = `
      color: #ff6b6b;
      font-size: 16px;
      font-weight: bold;
      background: linear-gradient(45deg, #ff6b6b, #feca57);
      padding: 10px;
      border-radius: 5px;
    `;

    console.log('%c⚠️ WARNING ⚠️', style);
    console.log('%cUnauthorized access to developer tools detected!', warningStyle);
    console.log('%cThis application is protected. Unauthorized inspection may violate terms of service.', 'color: #ff4444; font-size: 14px;');
    console.log('%cIf you are a developer working on this project, please contact the administrator.', 'color: #666; font-size: 12px;');
    
    // Optional: Redirect or take other action
    // window.location.href = '/unauthorized';
    
    // Optional: Blur the page content
    document.body.style.filter = 'blur(5px)';
    document.body.style.pointerEvents = 'none';
    
    // Create overlay warning
    createWarningOverlay();
  };

  const createWarningOverlay = () => {
    // Remove existing overlay if present
    const existing = document.getElementById('dev-tools-warning');
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = 'dev-tools-warning';
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.9);
      z-index: 9999999;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: white;
      font-family: Arial, sans-serif;
      text-align: center;
      padding: 20px;
    `;

    overlay.innerHTML = `
      <div style="background: linear-gradient(45deg, #ff6b6b, #feca57); padding: 30px; border-radius: 15px; max-width: 600px;">
        <h1 style="font-size: 48px; margin: 0 0 20px 0;">🛡️ Security Alert</h1>
        <h2 style="color: #2c3e50; margin: 0 0 20px 0;">Developer Tools Detected</h2>
        <p style="color: #2c3e50; font-size: 18px; line-height: 1.6; margin: 0 0 20px 0;">
          This application contains proprietary code and is protected against unauthorized inspection.
        </p>
        <p style="color: #2c3e50; font-size: 14px; margin: 0 0 30px 0;">
          If you are a legitimate developer, please contact the system administrator.
        </p>
        <button onclick="location.reload()" style="
          background: #2c3e50;
          color: white;
          border: none;
          padding: 15px 30px;
          font-size: 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
        " onmouseover="this.style.background='#34495e'" onmouseout="this.style.background='#2c3e50'">
          Reload Page
        </button>
      </div>
    `;

    document.body.appendChild(overlay);
  };

  // Run detection methods periodically
  const runDetection = () => {
    try {
      detectDevTools();
      detectDevToolsBySize();
      detectConsole();
    } catch (e) {
      // Ignore errors
    }
  };

  // Start detection
  setInterval(runDetection, 1000);

  // Disable right-click context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    return false;
  });

  // Disable common developer shortcuts
  document.addEventListener('keydown', (e) => {
    // Disable F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+U
    if (e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'C')) ||
        (e.ctrlKey && e.key === 'U')) {
      e.preventDefault();
      e.stopPropagation();
      handleDevToolsDetected();
      return false;
    }
  });

  // Disable drag and drop
  document.addEventListener('dragstart', (e) => e.preventDefault());
  document.addEventListener('drop', (e) => e.preventDefault());

  // Disable text selection in production
  if (process.env.NODE_ENV === 'production') {
    document.body.style.userSelect = 'none';
    document.body.style.webkitUserSelect = 'none';
    document.body.style.mozUserSelect = 'none';
    document.body.style.msUserSelect = 'none';
  }
};

// Console warning
export const showConsoleWarning = () => {
  if (typeof console !== 'undefined') {
    const style1 = 'color: #ff4444; font-size: 60px; font-weight: bold;';
    const style2 = 'color: #ff6b6b; font-size: 16px;';
    const style3 = 'color: #333; font-size: 14px;';
    
    console.log('%cSTOP!', style1);
    console.log('%cThis is a browser feature intended for developers. Unauthorized use may violate terms of service.', style2);
    console.log('%cIf someone told you to copy-paste something here, it is likely a scam.', style3);
  }
};
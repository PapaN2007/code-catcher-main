export default function QRCaptureOverlay() {
  const overlay = document.createElement("div");
  const html = `
  <div id="instructions">
    <p>Select the area containing your QR code by clicking and dragging.</p>
    <p>Right-click anywhere to capture the full tab.</p>
    <p>Press ESC to cancel and exit.</p>
  </div>

  <div id="selection" />

  <div id="selection-menu">
    <button type="button" id="restart-selection">
	Restart 
	<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw-icon lucide-rotate-ccw"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
    </button>
    <button type="button" id="confirm-selection">
	Confirm 
	<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check-icon lucide-check"><path d="M20 6 9 17l-5-5"/></svg>
    </button>
  </div>
  `;

  const style = document.createElement("style");
  const css = `
  .qr-overlay {
    position: fixed;
    flex-direction: column;
    inset: 0;
    background: rgba(0,0,0,0.4);
    cursor: crosshair;
    z-index: 9999999;
  }

  .qr-overlay #instructions {
    color: #ffffff;
    display: flex;
    flex-direction: column;
    gap: 16px;
    font-weight: 600;
    font-size: 1.6rem;
    justify-content: center;
    align-items: center;
    height: 100vh;
    width: 100vw;
    user-select: none;
    -webkit-user-select: none;
    -moz-user-select: none;
  }

  .qr-overlay #selection {
    border: 2px dashed #ffffff;
    resize: both;
    overflow: hidden;
    display: none;
    position: absolute;
  }

  .qr-overlay #selection-menu {
    position: fixed;
    display: none;
    justify-items: center;
    align-items: center;
    gap: 16px;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000000;
  }

  .qr-overlay #selection-menu button {
    color: #ffffff;
    gap: 8px;
    display: flex;
    padding: 8px 16px;
    font-size: 16px;
    font-weight: 500;
    border-radius: 8px;
    cursor: pointer;
  }

  .qr-overlay #selection-menu button:hover {
    opacity: 90%;
  }

  .qr-overlay #confirm-selection {
    background: #008235;
  }

  .qr-overlay #restart-selection {
    background: #1447e6;
  }
  `;

  overlay.classList.add("qr-overlay");
  overlay.innerHTML = html;
  style.textContent = css;
  document.body.appendChild(overlay);
  document.head.appendChild(style);

  document.body.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      overlay.remove();
      style.remove();
    }
  });

  const instructionsDiv = document.getElementById("instructions");
  const selectionDiv = document.getElementById("selection");
  const selectionMenuDiv = document.getElementById("selection-menu");
  const confirmButton = document.getElementById("confirm-selection");
  const restartButton = document.getElementById("restart-selection");

  let initialX, initialY;
  let selecting = false;

  overlay.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    overlay.remove();
    style.remove();
    chrome.runtime.sendMessage({ action: "capture-tab" });
  });

  overlay.addEventListener("mousedown", (e) => {
    if (e.button === 0 && !e.target.closest("#selection-menu, button")) {
      selecting = true;
      instructionsDiv.style.display = "none";
      initialX = e.clientX;
      initialY = e.clientY;

      selectionDiv.style.display = "block";
      selectionDiv.style.left = `${initialX}px`;
      selectionDiv.style.top = `${initialY}px`;
    }
  });

  overlay.addEventListener("mousemove", (e) => {
    if (!selecting) {
      return;
    }

    const width = Math.abs(e.clientX - initialX);
    const height = Math.abs(e.clientY - initialY);

    const left = e.clientX < initialX ? e.clientX : initialX;
    const top = e.clientY < initialY ? e.clientY : initialY;

    selectionDiv.style.left = `${left}px`;
    selectionDiv.style.top = `${top}px`;
    selectionDiv.style.width = `${width}px`;
    selectionDiv.style.height = `${height}px`;
  });

  overlay.addEventListener("mouseup", (e) => {
    if (e.button === 0 && e.target.closest(".qr-overlay")) {
      selecting = false;
      selectionMenuDiv.style.display = "flex";
    }
  });

  restartButton.addEventListener("click", (_) => {
    selecting = false;
    selectionDiv.style.display = "none";
    selectionMenuDiv.style.display = "none";
    instructionsDiv.style.display = "flex";
  });

  confirmButton.addEventListener("click", (_) => {
    const rect = selectionDiv.getBoundingClientRect();
    const crop = {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    };

    overlay.remove();
    style.remove();

    chrome.runtime.sendMessage({ action: "capture-tab", crop });
  });
}

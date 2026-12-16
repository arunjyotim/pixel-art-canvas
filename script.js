const gridSizes = { 8: 8, 16: 16, 32: 32 };
let currentSize = 16;
let currentTool = "pencil";
let currentColor = "#2f6f55";  
let isMouseDown = false;
const defaultPalette = [
  "#1b1b1a",
  "#62625e",
  "#ececea",
  "#ffffff",
  "#a63d40",  
  "#e9b872",
  "#2f6f55",
  "#335c67"
];
const gridEl = document.getElementById("pixel-grid");
const sizeSelect = document.getElementById("grid-size");
const colorPicker = document.getElementById("color-picker");  
const clearBtn = document.getElementById("clear-btn");
const exportBtn = document.getElementById("export-btn");
const themeToggle = document.getElementById("theme-toggle");
const paletteEl = document.getElementById("palette");
const pencilBtn = document.getElementById("tool-pencil");
const eraserBtn = document.getElementById("tool-eraser");
const fillBtn = document.getElementById("tool-fill");  
function initApp() {
  setupGrid();
  setupPalette();
  setupListeners();
}
function setupGrid() {
  gridEl.style.gridTemplateColumns = `repeat(${currentSize}, 1fr)`;  
  gridEl.innerHTML = "";
  const totalPixels = currentSize * currentSize;
  for (let i = 0; i < totalPixels; i++) {
    const pixel = document.createElement("button");
    pixel.className = "pixel";
    pixel.type = "button";
    pixel.addEventListener("mousedown", (e) => {  
      isMouseDown = true;
      handlePixelAction(pixel);
    });
    pixel.addEventListener("mouseenter", () => {
      if (isMouseDown) {
        handlePixelAction(pixel);
      }  
    });
    gridEl.appendChild(pixel);
  }
}
function setupPalette() {
  paletteEl.innerHTML = "";
  defaultPalette.forEach((hex) => {  
    const swatch = document.createElement("button");
    swatch.className = "palette-swatch";
    swatch.type = "button";
    swatch.style.backgroundColor = hex;
    swatch.addEventListener("click", () => {
      currentColor = hex;
      colorPicker.value = hex;  
      setTool("pencil");
    });
    paletteEl.appendChild(swatch);
  });
}
function setupListeners() {
  window.addEventListener("mouseup", () => {  
    isMouseDown = false;
  });
  sizeSelect.addEventListener("change", (e) => {
    currentSize = parseInt(e.target.value, 10);
    setupGrid();
  });
  colorPicker.addEventListener("input", (e) => {  
    currentColor = e.target.value;
    setTool("pencil");
  });
  clearBtn.addEventListener("click", () => {
    const pixels = gridEl.querySelectorAll(".pixel");
    pixels.forEach((p) => {
      p.style.backgroundColor = "";  
    });
  });
  pencilBtn.addEventListener("click", () => setTool("pencil"));
  eraserBtn.addEventListener("click", () => setTool("eraser"));
  fillBtn.addEventListener("click", () => setTool("fill"));
  themeToggle.addEventListener("click", () => {
    const root = document.documentElement;  
    const current = root.getAttribute("data-theme");
    if (current === "dark") {
      root.setAttribute("data-theme", "light");
    } else {
      root.setAttribute(
        "data-theme",
        window.matchMedia("(prefers-color-scheme: dark)").matches  
          ? "light"
          : "dark"
      );
    }
  });
  exportBtn.addEventListener("click", exportPNG);
}  
function setTool(tool) {
  currentTool = tool;
  pencilBtn.classList.remove("active");
  eraserBtn.classList.remove("active");
  fillBtn.classList.remove("active");
  if (tool === "pencil") {
    pencilBtn.classList.add("active");  
  } else if (tool === "eraser") {
    eraserBtn.classList.add("active");
  } else if (tool === "fill") {
    fillBtn.classList.add("active");
  }
}
function handlePixelAction(pixel) {  
  if (currentTool === "pencil") {
    pixel.style.backgroundColor = currentColor;
  } else if (currentTool === "eraser") {
    pixel.style.backgroundColor = "";
  } else if (currentTool === "fill") {
    floodFill(pixel);
  }  
}
function floodFill(startPixel) {
  const pixels = Array.from(gridEl.querySelectorAll(".pixel"));
  const startIndex = pixels.indexOf(startPixel);
  const targetColor = startPixel.style.backgroundColor;
  const replacementColor = currentColor;
  if (targetColor === replacementColor) {  
    return;
  }
  const queue = [startIndex];
  const visited = new Set();
  while (queue.length > 0) {
    const index = queue.shift();
    if (visited.has(index)) {  
      continue;
    }
    visited.add(index);
    const p = pixels[index];
    if (p.style.backgroundColor === targetColor) {
      p.style.backgroundColor = replacementColor;
      const x = index % currentSize;  
      const y = Math.floor(index / currentSize);
      if (x > 0) queue.push(index - 1);
      if (x < currentSize - 1) queue.push(index + 1);
      if (y > 0) queue.push(index - nativeWidthOffset(currentSize, index, -1));
      if (y < currentSize - 1) queue.push(index + nativeWidthOffset(currentSize, index, 1));
    }
  }  
}
function nativeWidthOffset(size, index, dir) {
  return size;
}
function exportPNG() {
  const scale = 16;
  const canvas = document.createElement("canvas");  
  canvas.width = currentSize * scale;
  canvas.height = currentSize * scale;
  const ctx = canvas.getContext("2d");
  const pixels = gridEl.querySelectorAll(".pixel");
  pixels.forEach((pixel, index) => {
    const x = (index % currentSize) * scale;
    const y = Math.floor(index / currentSize) * scale;  
    const color = pixel.style.backgroundColor;
    if (color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, scale, scale);
    }
  });
  const link = document.createElement("a");  
  link.download = "pixel-art.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}
initApp();



const dropZone = document.getElementById('drop-zone');
const uploadInput = document.getElementById('upload');
const controls = document.getElementById('controls');
const qualitySlider = document.getElementById('quality');
const qualityValue = document.getElementById('quality-value');
const formatSelect = document.getElementById('format');
const resultDiv = document.getElementById('result');
const originalSizeEl = document.getElementById('original-size');
const compressedSizeEl = document.getElementById('compressed-size');
const savedBadge = document.getElementById('saved-badge');
const downloadBtn = document.getElementById('download-btn');
const previewImg = document.getElementById('preview');

let originalFile = null;
let loadedImage = null;
let currentDownloadUrl = null;

// 點擊上傳區 → 開啟選檔視窗
dropZone.addEventListener('click', () => uploadInput.click());

// 檔案拖曳進入與離開的視覺效果
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('drag-over');
});

// 放開滑鼠接收拖曳進來的圖片
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    handleFile(file);
  }
});

// 透過點擊選擇圖片
uploadInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) handleFile(file);
});

// 讀取圖片的共用函式
function handleFile(file) {
  originalFile = file;
  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = () => {
    loadedImage = img;
    controls.classList.remove('hidden');
    compressImage();
  };
}

// 調整畫質或格式時即時更新
qualitySlider.addEventListener('input', () => {
  qualityValue.textContent = qualitySlider.value;
  compressImage();
});

formatSelect.addEventListener('change', compressImage);

// 核心壓縮函式
function compressImage() {
  if (!loadedImage) return;

  const canvas = document.createElement('canvas');
  canvas.width = loadedImage.width;
  canvas.height = loadedImage.height;
  const ctx = canvas.getContext('2d');

  const format = formatSelect.value;
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.drawImage(loadedImage, 0, 0);

  const quality = qualitySlider.value / 100;
  canvas.toBlob((blob) => {
    if (!blob) return;

    if (currentDownloadUrl) {
      URL.revokeObjectURL(currentDownloadUrl);
    }
    currentDownloadUrl = URL.createObjectURL(blob);

    // 格式化檔案大小（超過 1024 KB 就顯示 MB）
    originalSizeEl.textContent = formatBytes(originalFile.size);
    compressedSizeEl.textContent = formatBytes(blob.size);

    const savedPercent = ((1 - blob.size / originalFile.size) * 100).toFixed(1);
    savedBadge.textContent = savedPercent >= 0 ? `省下 ${savedPercent}%` : `增加 ${Math.abs(savedPercent)}%`;

    const ext = format === 'image/webp' ? 'webp' : 'jpg';
    const baseName = originalFile.name.replace(/\.[^/.]+$/, '');
    downloadBtn.href = currentDownloadUrl;
    downloadBtn.download = `${baseName}_compressed.${ext}`;
    previewImg.src = currentDownloadUrl;

    resultDiv.classList.remove('hidden');
  }, format, quality);
}

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
  return (bytes / 1024).toFixed(1) + ' KB';
}
// Scribd Downloader - Frontend JavaScript

const form = document.getElementById('downloadForm');
const urlInput = document.getElementById('urlInput');
const submitBtn = document.getElementById('submitBtn');
const progressSection = document.getElementById('progressSection');
const progressBar = document.getElementById('progressBar');
const progressPercent = document.getElementById('progressPercent');
const progressMessage = document.getElementById('progressMessage');
const resultSection = document.getElementById('resultSection');
const errorSection = document.getElementById('errorSection');
const downloadBtn = document.getElementById('downloadBtn');

let pdfData = null;
let pdfFilename = null;

// Form submission
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const url = urlInput.value.trim();
    
    if (!url) {
        showError('Vui lòng nhập URL Scribd');
        return;
    }
    
    // Validate URL
    if (!url.includes('scribd.com/document/')) {
        showError('URL không hợp lệ. Vui lòng nhập URL Scribd hợp lệ.');
        return;
    }
    
    // Reset UI
    resetForm();
    hideAllSections();
    
    // Show progress
    showProgress();
    setProgress(0, 'Đang khởi tạo...');
    
    // Disable form
    submitBtn.disabled = true;
    submitBtn.querySelector('.btn-text').style.display = 'none';
    submitBtn.querySelector('.btn-loader').style.display = 'flex';
    
    try {
        // Simulate progress updates
        const progressInterval = setInterval(() => {
            updateProgressFromServer();
        }, 500);
        
        // Make API call
        const response = await fetch('/api/download', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: url })
        });
        
        clearInterval(progressInterval);
        
        const data = await response.json();
        
        if (data.success) {
            pdfData = data.pdf_data;
            pdfFilename = data.filename;
            
            setProgress(100, 'Hoàn thành!');
            
            setTimeout(() => {
                showResult(data.filename, data.size);
            }, 500);
        } else {
            showError(data.error || 'Có lỗi xảy ra khi xử lý');
        }
        
    } catch (error) {
        showError('Lỗi kết nối: ' + error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').style.display = 'inline';
        submitBtn.querySelector('.btn-loader').style.display = 'none';
    }
});

// Download PDF
downloadBtn.addEventListener('click', () => {
    if (!pdfData) return;
    
    try {
        // Convert base64 to blob
        const byteCharacters = atob(pdfData);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = pdfFilename || 'scribd_document.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
    } catch (error) {
        showError('Lỗi khi tải file: ' + error.message);
    }
});

// Update progress from server
async function updateProgressFromServer() {
    try {
        const response = await fetch('/api/status');
        const data = await response.json();
        
        if (data.status && data.status.is_processing) {
            const progress = data.status.progress || 0;
            const message = data.status.message || 'Đang xử lý...';
            setProgress(progress, message);
        }
    } catch (error) {
        // Ignore errors
    }
}

// Show progress section
function showProgress() {
    progressSection.style.display = 'block';
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
}

// Set progress
function setProgress(percent, message) {
    progressBar.style.width = percent + '%';
    progressPercent.textContent = Math.round(percent) + '%';
    progressMessage.textContent = message || 'Đang xử lý...';
}

// Show result
function showResult(filename, size) {
    hideAllSections();
    resultSection.style.display = 'block';
    document.getElementById('resultFilename').textContent = filename;
    document.getElementById('resultSize').textContent = size;
    
    // Scroll to result
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Show error
function showError(message) {
    hideAllSections();
    errorSection.style.display = 'block';
    document.getElementById('errorMessage').textContent = message;
    
    // Scroll to error
    errorSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Hide all sections
function hideAllSections() {
    progressSection.style.display = 'none';
    resultSection.style.display = 'none';
    errorSection.style.display = 'none';
}

// Reset form
function resetForm() {
    hideAllSections();
    pdfData = null;
    pdfFilename = null;
    setProgress(0, '');
}

// Make resetForm available globally
window.resetForm = resetForm;


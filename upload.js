/**
 * Riskguard Document Upload Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const dropzone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("file-input");
    const categorySelect = document.getElementById("category-select");
    const webhookUrlEl = document.getElementById("webhook-url");
    const uploadBtn = document.getElementById("upload-btn");
    const fileList = document.getElementById("file-list");

    const STORAGE_KEY = "rg_upload_webhook_url";
    const DEFAULT_WEBHOOK = "https://fatthuat.app.n8n.cloud/webhook/rg-upload-document";
    
    // Load saved URL
    const savedUrl = localStorage.getItem(STORAGE_KEY);
    webhookUrlEl.value = savedUrl || DEFAULT_WEBHOOK;

    webhookUrlEl.addEventListener("change", () => {
        localStorage.setItem(STORAGE_KEY, webhookUrlEl.value.trim());
    });

    let currentFiles = [];

    // Drag & Drop
    dropzone.addEventListener("click", () => fileInput.click());

    ["dragenter", "dragover"].forEach(ev => {
        dropzone.addEventListener(ev, (e) => {
            e.preventDefault();
            dropzone.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach(ev => {
        dropzone.addEventListener(ev, (e) => {
            e.preventDefault();
            dropzone.classList.remove("dragover");
        });
    });

    dropzone.addEventListener("drop", (e) => {
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });

    fileInput.addEventListener("change", (e) => {
        const files = Array.from(e.target.files);
        handleFiles(files);
    });

    async function handleFiles(files) {
        for (const file of files) {
            const kind = getKind(file);
            if (!kind) {
                showToast(`Unsupported file: ${file.name}`, 'error');
                continue;
            }

            try {
                let content = "";
                if (kind === "excel") {
                    content = await parseExcel(file);
                } else {
                    content = await readAsText(file);
                }
                
                const fileData = { 
                    filename: file.name, 
                    kind, 
                    content: content.trim(),
                    size: file.size,
                    status: 'ready'
                };

                currentFiles.push(fileData);
                renderFileList();

            } catch (err) {
                console.error(err);
                showToast(`Failed to parse ${file.name}`, 'error');
            }
        }
    }

    function renderFileList() {
        fileList.innerHTML = currentFiles.map((file, index) => `
            <div class="file-item glass">
                <div style="display: flex; align-items: center; gap: 12px;">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                        <polyline points="13 2 13 9 20 9"></polyline>
                    </svg>
                    <div>
                        <div style="font-size: 0.9rem; font-weight: 500;">${file.filename}</div>
                        <div style="font-size: 0.75rem; color: var(--text-muted);">${formatBytes(file.size)} • ${file.kind}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <span class="status-badge ${file.status}">${file.status.toUpperCase()}</span>
                    <button class="remove-file" onclick="removeFile(${index})" style="background: none; border: none; color: var(--error); cursor: pointer;">
                        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            </div>
        `).join('');
    }

    window.removeFile = (index) => {
        currentFiles.splice(index, 1);
        renderFileList();
    };

    async function uploadFiles() {
        if (currentFiles.length === 0) {
            showToast("No files to upload", "warn");
            return;
        }

        const url = webhookUrlEl.value.trim();
        const category = categorySelect.value;
        
        uploadBtn.disabled = true;
        showToast("Starting upload...", "info");

        for (let i = 0; i < currentFiles.length; i++) {
            const file = currentFiles[i];
            file.status = 'uploading';
            renderFileList();

            try {
                const res = await fetch(url, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        filename: file.filename,
                        kind: file.kind,
                        content: file.content,
                        category: category
                    }),
                });

                if (res.ok) {
                    file.status = 'success';
                    showToast(`Uploaded ${file.filename}`, "success");
                } else {
                    file.status = 'error';
                    showToast(`Failed to upload ${file.filename}`, "error");
                }
            } catch (err) {
                file.status = 'error';
                showToast(`Network error for ${file.filename}`, "error");
            }
            renderFileList();
        }
        
        uploadBtn.disabled = false;
    }

    uploadBtn.addEventListener('click', uploadFiles);

    // Helpers (reused from app.js)
    function getKind(file) {
        const name = file.name.toLowerCase();
        if (name.endsWith(".xlsx") || name.endsWith(".xls")) return "excel";
        if (name.endsWith(".csv")) return "csv";
        if (name.endsWith(".tsv")) return "tsv";
        if (name.endsWith(".txt")) return "text";
        return null;
    }

    async function readAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ""));
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    async function parseExcel(file) {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: "array" });
        return workbook.SheetNames.map(name => {
            const csv = XLSX.utils.sheet_to_csv(workbook.Sheets[name]);
            return `# Sheet: ${name}\n${csv}`;
        }).join("\n\n");
    }

    function formatBytes(bytes) {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function showToast(message, type) {
        // Simple toast implementation
        const toast = document.createElement('div');
        toast.className = `toast glass ${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    }

    // Toast Styling
    const style = document.createElement('style');
    style.textContent = `
        .toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 0.9rem;
            z-index: 2000;
            animation: slideUp 0.3s var(--ease-breath);
        }
        .toast.success { border-color: var(--success); color: var(--success); }
        .toast.error { border-color: var(--error); color: var(--error); }
        .toast.warn { border-color: var(--warn); color: var(--warn); }
        .toast.info { border-color: var(--accent); color: var(--accent); }
        
        .status-badge {
            font-size: 0.65rem;
            padding: 2px 8px;
            border-radius: 4px;
            font-weight: 600;
        }
        .status-badge.ready { background: rgba(255, 255, 255, 0.1); color: var(--text-muted); }
        .status-badge.uploading { background: rgba(46, 134, 222, 0.2); color: var(--accent); }
        .status-badge.success { background: rgba(39, 174, 96, 0.2); color: var(--success); }
        .status-badge.error { background: rgba(231, 76, 60, 0.2); color: var(--error); }

        @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(style);
});

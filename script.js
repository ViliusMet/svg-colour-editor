class SVGColorChanger {
    constructor() {
        this.svgInput = document.getElementById('svg-input');
        this.colorList = document.getElementById('color-list');
        this.svgPreview = document.getElementById('svg-preview');
        this.downloadBtn = document.getElementById('download-btn');
        this.downloadPngBtn = document.getElementById('download-png-btn');
        this.clearBtn = document.getElementById('clear-btn');
        this.paletteNameInput = document.getElementById('palette-name');
        this.savePaletteBtn = document.getElementById('save-palette-btn');
        this.savedPalettesContainer = document.getElementById('saved-palettes');
        this.canvasColorPicker = document.getElementById('canvas-color');
        this.canvasTransparentBtn = document.getElementById('canvas-transparent');
        
        this.currentSVG = '';
        this.detectedColors = new Map();
        this.colorMappings = new Map();
        this.savedPalettes = new Map();
        this.currentFileName = null;
        
        this.init();
    }
    
    init() {
        this.svgInput.addEventListener('input', () => this.handleSVGInput());
        this.downloadBtn.addEventListener('click', () => this.downloadSVG());
        this.downloadPngBtn.addEventListener('click', () => this.downloadPNG());
        this.clearBtn.addEventListener('click', () => this.clearAll());
        this.savePaletteBtn.addEventListener('click', () => this.savePalette());
        this.paletteNameInput.addEventListener('input', () => this.updateSavePaletteButton());
        this.paletteNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.savePalette();
        });
        
        // Setup canvas background controls
        this.canvasColorPicker.addEventListener('input', (e) => this.changeCanvasBackground(e.target.value));
        this.canvasTransparentBtn.addEventListener('click', () => this.toggleTransparentCanvas());
        
        // Setup drag and drop functionality
        this.setupDragAndDrop();
        
        // Load saved palettes from localStorage
        this.loadSavedPalettes();
        
        // Add some example SVG for demonstration
        this.addExampleSVG();
    }
    
    addExampleSVG() {
        const exampleSVG = `<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
  <circle cx="100" cy="100" r="80" fill="#FF6B6B" stroke="#4ECDC4" stroke-width="4"/>
  <rect x="70" y="70" width="60" height="60" fill="#45B7D1" opacity="0.7"/>
  <polygon points="100,50 130,90 70,90" fill="#96CEB4"/>
</svg>`;
        
        this.svgInput.value = exampleSVG;
        this.handleSVGInput();
    }
    
    handleSVGInput() {
        this.currentSVG = this.svgInput.value.trim();
        
        if (this.currentSVG) {
            // If this is manual input (not from file drop), clear the filename
            // We can detect this by checking if the content changed significantly from what we loaded
            if (this.currentFileName && !this.isFromFileLoad) {
                this.currentFileName = null;
            }
            this.isFromFileLoad = false;
            
            this.detectColors();
            this.updatePreview();
            this.downloadBtn.disabled = false;
            this.downloadPngBtn.disabled = false;
        } else {
            this.clearPreview();
            this.clearColorList();
            this.downloadBtn.disabled = true;
            this.downloadPngBtn.disabled = true;
        }
    }
    
    detectColors() {
        const hexColorRegex = /#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\b/g;
        const namedColorRegex = /(?:fill|stroke|color)\s*[:=]\s*["']?([a-zA-Z]+)["']?/g;
        
        this.detectedColors.clear();
        this.colorMappings.clear();
        
        // Find hex colors
        let match;
        while ((match = hexColorRegex.exec(this.currentSVG)) !== null) {
            const color = match[0].toUpperCase();
            if (!this.detectedColors.has(color)) {
                this.detectedColors.set(color, {
                    original: color,
                    occurrences: 0,
                    type: 'hex'
                });
            }
            this.detectedColors.get(color).occurrences++;
            this.colorMappings.set(color, color);
        }
        
        // Find named colors (basic implementation)
        const commonColors = {
            'red': '#FF0000', 'green': '#008000', 'blue': '#0000FF',
            'black': '#000000', 'white': '#FFFFFF', 'yellow': '#FFFF00',
            'cyan': '#00FFFF', 'magenta': '#FF00FF', 'orange': '#FFA500',
            'purple': '#800080', 'brown': '#A52A2A', 'pink': '#FFC0CB',
            'gray': '#808080', 'grey': '#808080'
        };
        
        while ((match = namedColorRegex.exec(this.currentSVG)) !== null) {
            const colorName = match[1].toLowerCase();
            if (commonColors[colorName]) {
                const hexEquivalent = commonColors[colorName];
                if (!this.detectedColors.has(hexEquivalent)) {
                    this.detectedColors.set(hexEquivalent, {
                        original: colorName,
                        occurrences: 0,
                        type: 'named'
                    });
                }
                this.detectedColors.get(hexEquivalent).occurrences++;
                this.colorMappings.set(hexEquivalent, hexEquivalent);
            }
        }
        
        this.updateColorList();
    }
    
    updateColorList() {
        if (this.detectedColors.size === 0) {
            this.colorList.innerHTML = '<p class="no-colors">No colors detected in SVG</p>';
            return;
        }
        
        let html = '';
        this.detectedColors.forEach((colorInfo, color) => {
            const occurrenceText = colorInfo.occurrences === 1 ? '1 occurrence' : `${colorInfo.occurrences} occurrences`;
            
            html += `
                <div class="color-item" data-color="${color}">
                    <div class="color-preview" style="background-color: ${color}"></div>
                    <div class="color-info">
                        <div class="color-value">${colorInfo.original}</div>
                        <div class="color-usage">${occurrenceText}</div>
                    </div>
                    <input type="color" class="color-picker" value="${color}" data-original="${color}" title="Color picker">
                </div>
            `;
        });
        
        this.colorList.innerHTML = html;
        
        // Add event listeners to color pickers
        this.colorList.querySelectorAll('.color-picker').forEach(picker => {
            picker.addEventListener('input', (e) => this.handleColorPickerChange(e));
        });
    }
    
    handleColorPickerChange(event) {
        const newColor = event.target.value.toUpperCase();
        const originalColor = event.target.dataset.original;
        const colorItem = event.target.closest('.color-item');
        
        this.colorMappings.set(originalColor, newColor);
        
        // Update the preview color
        const previewDiv = colorItem.querySelector('.color-preview');
        previewDiv.style.backgroundColor = newColor;
        
        this.updatePreview();
        this.updateSavePaletteButton();
    }
    
    updatePreview() {
        if (!this.currentSVG) {
            this.clearPreview();
            return;
        }
        
        let modifiedSVG = this.currentSVG;
        
        // Replace colors in SVG
        this.colorMappings.forEach((newColor, originalColor) => {
            if (newColor !== originalColor) {
                // Find the original color info to get the actual original value
                const colorInfo = this.detectedColors.get(originalColor);
                if (colorInfo) {
                    if (colorInfo.type === 'hex') {
                        // Replace hex colors (case insensitive)
                        const regex = new RegExp(colorInfo.original.replace('#', '#'), 'gi');
                        modifiedSVG = modifiedSVG.replace(regex, newColor);
                    } else if (colorInfo.type === 'named') {
                        // Replace named colors
                        const regex = new RegExp(`\\b${colorInfo.original}\\b`, 'gi');
                        modifiedSVG = modifiedSVG.replace(regex, newColor);
                    }
                }
            }
        });
        
        try {
            // Validate SVG by trying to parse it
            const parser = new DOMParser();
            const svgDoc = parser.parseFromString(modifiedSVG, 'image/svg+xml');
            const parseError = svgDoc.querySelector('parsererror');
            
            if (parseError) {
                throw new Error('Invalid SVG');
            }
            
            this.svgPreview.innerHTML = modifiedSVG;
        } catch (error) {
            this.svgPreview.innerHTML = `
                <div style="color: #e74c3c; text-align: center;">
                    <p>Invalid SVG format</p>
                    <p style="font-size: 0.9em; margin-top: 5px;">Please check your SVG syntax</p>
                </div>
            `;
        }
    }
    
    downloadSVG() {
        if (!this.currentSVG) return;
        
        let modifiedSVG = this.currentSVG;
        
        // Apply all color changes
        this.colorMappings.forEach((newColor, originalColor) => {
            if (newColor !== originalColor) {
                const colorInfo = this.detectedColors.get(originalColor);
                if (colorInfo) {
                    if (colorInfo.type === 'hex') {
                        const regex = new RegExp(colorInfo.original.replace('#', '#'), 'gi');
                        modifiedSVG = modifiedSVG.replace(regex, newColor);
                    } else if (colorInfo.type === 'named') {
                        const regex = new RegExp(`\\b${colorInfo.original}\\b`, 'gi');
                        modifiedSVG = modifiedSVG.replace(regex, newColor);
                    }
                }
            }
        });
        
        // Generate filename based on uploaded file or default
        let filename = 'modified-svg.svg';
        if (this.currentFileName) {
            // Remove extension and add 'modified-' prefix
            const nameWithoutExt = this.currentFileName.replace(/\.[^/.]+$/, '');
            filename = `modified-${nameWithoutExt}.svg`;
        }
        
        // Create and download file
        const blob = new Blob([modifiedSVG], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    async downloadPNG() {
        if (!this.currentSVG) return;
        
        try {
            // Get the modified SVG content
            let modifiedSVG = this.currentSVG;
            
            // Apply all color changes
            this.colorMappings.forEach((newColor, originalColor) => {
                if (newColor !== originalColor) {
                    const colorInfo = this.detectedColors.get(originalColor);
                    if (colorInfo) {
                        if (colorInfo.type === 'hex') {
                            const regex = new RegExp(colorInfo.original.replace('#', '#'), 'gi');
                            modifiedSVG = modifiedSVG.replace(regex, newColor);
                        } else if (colorInfo.type === 'named') {
                            const regex = new RegExp(`\\b${colorInfo.original}\\b`, 'gi');
                            modifiedSVG = modifiedSVG.replace(regex, newColor);
                        }
                    }
                }
            });
            
            // Create a temporary canvas
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Create an image from the SVG
            const img = new Image();
            const svgBlob = new Blob([modifiedSVG], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(svgBlob);
            
            // Wait for image to load
            await new Promise((resolve, reject) => {
                img.onload = () => {
                    // Set canvas size to match image
                    canvas.width = img.width || 800; // Default width if not specified
                    canvas.height = img.height || 600; // Default height if not specified
                    
                    // Get background color or use transparent
                    const isTransparent = this.svgPreview.classList.contains('transparent');
                    if (!isTransparent) {
                        // Fill background with selected color
                        ctx.fillStyle = this.canvasColorPicker.value;
                        ctx.fillRect(0, 0, canvas.width, canvas.height);
                    }
                    
                    // Draw the SVG image
                    ctx.drawImage(img, 0, 0);
                    
                    resolve();
                };
                img.onerror = reject;
                img.src = url;
            });
            
            // Convert canvas to blob and download
            canvas.toBlob((blob) => {
                if (blob) {
                    // Generate filename
                    let filename = 'modified-svg.png';
                    if (this.currentFileName) {
                        const nameWithoutExt = this.currentFileName.replace(/\.[^/.]+$/, '');
                        filename = `modified-${nameWithoutExt}.png`;
                    }
                    
                    // Create download link
                    const downloadUrl = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = filename;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(downloadUrl);
                    
                    this.showNotification('PNG downloaded successfully!', 'success');
                } else {
                    throw new Error('Failed to create PNG blob');
                }
            }, 'image/png');
            
            // Clean up
            URL.revokeObjectURL(url);
            
        } catch (error) {
            console.error('PNG download error:', error);
            this.showNotification('Failed to download PNG. Please try again.', 'error');
        }
    }
    
    clearAll() {
        this.svgInput.value = '';
        this.currentSVG = '';
        this.currentFileName = null;
        this.detectedColors.clear();
        this.colorMappings.clear();
        this.clearPreview();
        this.clearColorList();
        this.downloadBtn.disabled = true;
        this.downloadPngBtn.disabled = true;
    }
    
    clearPreview() {
        this.svgPreview.innerHTML = '<p class="no-preview">SVG preview will appear here</p>';
    }
    
    clearColorList() {
        this.colorList.innerHTML = '<p class="no-colors">No colors detected. Paste SVG code above.</p>';
    }
    
    // Canvas Background Methods
    changeCanvasBackground(color) {
        this.svgPreview.style.backgroundColor = color;
        this.svgPreview.classList.remove('transparent');
        this.canvasTransparentBtn.classList.remove('active');
    }
    
    toggleTransparentCanvas() {
        const isTransparent = this.svgPreview.classList.contains('transparent');
        
        if (isTransparent) {
            // Switch back to solid color
            this.svgPreview.classList.remove('transparent');
            this.svgPreview.style.backgroundColor = this.canvasColorPicker.value;
            this.canvasTransparentBtn.classList.remove('active');
        } else {
            // Switch to transparent/checkerboard
            this.svgPreview.classList.add('transparent');
            this.svgPreview.style.backgroundColor = '';
            this.canvasTransparentBtn.classList.add('active');
        }
    }
    
    // Drag and Drop Methods
    setupDragAndDrop() {
        const textarea = this.svgInput;
        const textareaContainer = textarea.parentElement;
        
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            textarea.addEventListener(eventName, this.preventDefaults, false);
            textareaContainer.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });
        
        // Highlight drop area
        ['dragenter', 'dragover'].forEach(eventName => {
            textarea.addEventListener(eventName, () => this.highlight(textarea), false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            textarea.addEventListener(eventName, () => this.unhighlight(textarea), false);
        });
        
        // Handle dropped files
        textarea.addEventListener('drop', (e) => this.handleDrop(e), false);
    }
    
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    highlight(element) {
        element.classList.add('drag-over');
    }
    
    unhighlight(element) {
        element.classList.remove('drag-over');
    }
    
    handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            this.handleFiles(files);
        }
    }
    
    handleFiles(files) {
        const file = files[0];
        
        // Check if it's an SVG file
        if (!this.isValidSVGFile(file)) {
            this.showNotification('Please drop a valid SVG file (.svg)', 'error');
            return;
        }
        
        // Read the file
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target.result;
            
            // Validate SVG content
            if (this.isValidSVGContent(content)) {
                this.svgInput.value = content;
                this.currentFileName = file.name;
                this.isFromFileLoad = true;
                this.handleSVGInput();
                this.showNotification(`SVG file "${file.name}" loaded successfully!`, 'success');
            } else {
                this.showNotification('Invalid SVG file content', 'error');
            }
        };
        
        reader.onerror = () => {
            this.showNotification('Error reading file', 'error');
        };
        
        reader.readAsText(file);
    }
    
    isValidSVGFile(file) {
        // Check file extension
        const validExtensions = ['.svg'];
        const fileName = file.name.toLowerCase();
        const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
        
        // Check MIME type
        const validMimeTypes = ['image/svg+xml', 'text/xml', 'application/xml'];
        const hasValidMimeType = validMimeTypes.includes(file.type) || file.type === '';
        
        return hasValidExtension && (hasValidMimeType || file.type === '');
    }
    
    isValidSVGContent(content) {
        try {
            // Check if content contains SVG tag
            if (!content.includes('<svg')) {
                return false;
            }
            
            // Try to parse as XML
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(content, 'image/svg+xml');
            const parseError = xmlDoc.querySelector('parsererror');
            
            return !parseError;
        } catch (error) {
            return false;
        }
    }
    
    // Palette Management Methods
    loadSavedPalettes() {
        try {
            const saved = localStorage.getItem('svg-color-palettes');
            if (saved) {
                const palettes = JSON.parse(saved);
                this.savedPalettes = new Map(Object.entries(palettes));
            }
        } catch (error) {
            console.warn('Failed to load saved palettes:', error);
            this.savedPalettes = new Map();
        }
        this.updatePalettesList();
    }
    
    savePalettesToStorage() {
        try {
            const palettesObject = Object.fromEntries(this.savedPalettes);
            localStorage.setItem('svg-color-palettes', JSON.stringify(palettesObject));
        } catch (error) {
            console.warn('Failed to save palettes:', error);
        }
    }
    
    updateSavePaletteButton() {
        const hasName = this.paletteNameInput.value.trim().length > 0;
        const hasColors = this.colorMappings.size > 0;
        const hasChanges = Array.from(this.colorMappings.entries()).some(([original, new_color]) => original !== new_color);
        
        this.savePaletteBtn.disabled = !hasName || !hasColors || !hasChanges;
    }
    
    savePalette() {
        const paletteName = this.paletteNameInput.value.trim();
        if (!paletteName) return;
        
        // Only save colors that have been changed
        const changedColors = {};
        this.colorMappings.forEach((newColor, originalColor) => {
            if (newColor !== originalColor) {
                changedColors[originalColor] = newColor;
            }
        });
        
        if (Object.keys(changedColors).length === 0) return;
        
        const palette = {
            name: paletteName,
            mappings: changedColors,
            created: new Date().toISOString(),
            colorCount: Object.keys(changedColors).length
        };
        
        this.savedPalettes.set(paletteName, palette);
        this.savePalettesToStorage();
        this.updatePalettesList();
        
        // Clear the input
        this.paletteNameInput.value = '';
        this.updateSavePaletteButton();
        
        // Show success feedback
        this.showNotification(`Palette "${paletteName}" saved!`, 'success');
    }
    
    applyPalette(paletteName) {
        const palette = this.savedPalettes.get(paletteName);
        if (!palette) return;
        
        // Apply the palette mappings to current colors
        Object.entries(palette.mappings).forEach(([originalColor, newColor]) => {
            if (this.colorMappings.has(originalColor)) {
                this.colorMappings.set(originalColor, newColor);
                
                // Update color picker
                const colorPicker = document.querySelector(`.color-picker[data-original="${originalColor}"]`);
                
                if (colorPicker) {
                    colorPicker.value = newColor;
                    
                    // Update the preview color
                    const colorItem = colorPicker.closest('.color-item');
                    const previewDiv = colorItem.querySelector('.color-preview');
                    previewDiv.style.backgroundColor = newColor;
                }
            }
        });
        
        this.updatePreview();
        this.showNotification(`Palette "${paletteName}" applied!`, 'success');
    }
    
    deletePalette(paletteName) {
        if (confirm(`Are you sure you want to delete the palette "${paletteName}"?`)) {
            this.savedPalettes.delete(paletteName);
            this.savePalettesToStorage();
            this.updatePalettesList();
            this.showNotification(`Palette "${paletteName}" deleted!`, 'info');
        }
    }
    
    updatePalettesList() {
        if (this.savedPalettes.size === 0) {
            this.savedPalettesContainer.innerHTML = '<p class="no-palettes">No saved palettes</p>';
            return;
        }
        
        let html = '';
        this.savedPalettes.forEach((palette, name) => {
            const colorDots = Object.values(palette.mappings)
                .slice(0, 6) // Show max 6 colors
                .map(color => `<div class="palette-color-dot" style="background-color: ${color}"></div>`)
                .join('');
            
            const moreText = Object.keys(palette.mappings).length > 6 ? 
                ` +${Object.keys(palette.mappings).length - 6}` : '';
            
            html += `
                <div class="palette-item">
                    <div class="palette-info">
                        <div class="palette-name">${this.escapeHtml(name)}</div>
                        <div class="palette-preview">${colorDots}</div>
                        <div class="palette-count">${palette.colorCount} color${palette.colorCount === 1 ? '' : 's'}${moreText}</div>
                    </div>
                    <div class="palette-actions">
                        <button class="apply-palette-btn" onclick="svgColorChanger.applyPalette('${this.escapeHtml(name)}')">
                            Apply
                        </button>
                        <button class="delete-palette-btn" onclick="svgColorChanger.deletePalette('${this.escapeHtml(name)}')">
                            Delete
                        </button>
                    </div>
                </div>
            `;
        });
        
        this.savedPalettesContainer.innerHTML = html;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML.replace(/'/g, '&#39;');
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            ${type === 'success' ? 'background: linear-gradient(135deg, #28a745, #20c997);' : 
              type === 'error' ? 'background: linear-gradient(135deg, #dc3545, #c82333);' :
              'background: linear-gradient(135deg, #17a2b8, #138496);'}
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Make instance globally accessible for palette actions
let svgColorChanger;

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    svgColorChanger = new SVGColorChanger();
}); 
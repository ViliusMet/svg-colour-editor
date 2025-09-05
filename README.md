# SVG Color Changer

A simple, single-page web application that allows you to modify colors in SVG files and download the results.

## Features

- **SVG Input**: Paste SVG code or drag & drop SVG files into the text area
- **Live Preview**: See your SVG rendered in real-time with customizable canvas background
- **Color Detection**: Automatically detects hex colors (#FF6B6B) and common named colors (red, blue, etc.)
- **Color Modification**: Use color pickers to change any detected color
- **Live Updates**: Preview updates instantly as you change colors
- **Color Palettes**: Save and reuse color schemes with local browser storage
- **Bulk Apply**: Apply saved palettes to quickly change multiple colors at once
- **Download**: Download as SVG or PNG with the selected background color (preserves original filename if uploaded)

## How to Use

1. **Open the Application**: Open `index.html` in any modern web browser
2. **Input SVG**: Paste your SVG code in the text area OR drag and drop an SVG file (a sample SVG is provided by default)
3. **Modify Colors**: 
   - Detected colors will appear below the text area
   - Each color shows its hex value and usage count
   - Click the color picker next to any color to change it
4. **Save Color Palettes**:
   - After changing colors, enter a palette name and click "Save Palette"
   - Saved palettes appear in the "Color Palettes" section
   - Each palette shows a preview of the colors and can be applied or deleted
5. **Apply Palettes**: Click "Apply" on any saved palette to bulk-change colors
6. **Preview**: Watch the SVG preview update in real-time as you change colors
   - Use the background color picker to test your SVG against different backgrounds
   - Click the checkerboard button for transparent background preview
7. **Download**: 
   - Click "Download Modified SVG" to save as SVG format
   - Click "Download as PNG" to save as PNG with the current background color
   - Filenames will be based on uploaded file if available

## Technical Details

- **Pure Frontend**: Built with HTML, CSS, and vanilla JavaScript - no dependencies
- **Responsive Design**: Works on desktop and mobile devices
- **Color Detection**: Supports hex colors (#RGB, #RRGGBB) and common named colors
- **File Handling**: Drag & drop SVG files with validation and error handling
- **Local Storage**: Palettes are saved in browser's localStorage for persistence
- **Bulk Operations**: Apply entire color schemes with one click
- **Error Handling**: Validates SVG syntax and shows helpful error messages

## Browser Compatibility

Works in all modern browsers that support:
- ES6 Classes
- Color input type
- Blob API
- DOMParser

## File Structure

```
├── index.html    # Main HTML file
├── styles.css    # CSS styles
├── script.js     # JavaScript functionality
└── README.md     # This file
```

## Example SVG

The application comes with a sample SVG that demonstrates various color types:
- Circle with hex fill and stroke colors
- Rectangle with hex fill
- Polygon with hex fill
- Text with hex color

Feel free to replace it with your own SVG code! 
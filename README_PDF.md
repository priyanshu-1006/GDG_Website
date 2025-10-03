# PDF Generation Instructions

This directory contains tools to generate a professional PDF from the `analysis.md` file.

## Quick Start (Recommended)

### Option 1: Simple PDF Generator (No external dependencies)
```bash
python generate_simple_pdf.py
```

### Option 2: Advanced PDF Generator (Requires wkhtmltopdf)
```bash
# Install dependencies first
pip install -r requirements.txt

# Generate PDF
python generate_pdf.py
```

### Option 3: Windows Batch Script
Double-click `generate_pdf.bat` or run:
```cmd
generate_pdf.bat
```

## Requirements

### For Simple PDF Generator
- Python 3.6+
- reportlab (automatically installed)

### For Advanced PDF Generator
- Python 3.6+
- wkhtmltopdf (see installation instructions below)
- Required Python packages (see requirements.txt)

## Installing wkhtmltopdf

### Windows
1. Download from: https://wkhtmltopdf.org/downloads.html
2. Install the executable
3. Add to PATH or place in project directory

### macOS
```bash
brew install wkhtmltopdf
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install wkhtmltopdf
```

### Linux (CentOS/RHEL)
```bash
sudo yum install wkhtmltopdf
```

## Output

Both generators will create a timestamped PDF file:
- Simple: `GDG_Website_Analysis_Simple_YYYYMMDD_HHMMSS.pdf`
- Advanced: `GDG_Website_Analysis_YYYYMMDD_HHMMSS.pdf`

## Features

### Simple PDF Generator
- ✅ No external dependencies
- ✅ Fast generation
- ✅ Basic formatting
- ✅ Cross-platform
- ❌ Limited styling

### Advanced PDF Generator
- ✅ Professional styling
- ✅ Syntax highlighting
- ✅ Google Material Design
- ✅ Table of contents
- ✅ Headers and footers
- ❌ Requires wkhtmltopdf

## Troubleshooting

### "wkhtmltopdf not found"
1. Make sure wkhtmltopdf is installed
2. Check if it's in your PATH
3. Use the simple PDF generator as alternative

### "Permission denied"
- Make sure you have write permissions in the directory
- Close any existing PDF files that might be open

### "Module not found"
```bash
pip install -r requirements.txt
```

## File Structure
```
├── analysis.md                    # Source markdown file
├── generate_pdf.py               # Advanced PDF generator
├── generate_simple_pdf.py        # Simple PDF generator
├── generate_pdf.bat             # Windows batch script
├── requirements.txt             # Python dependencies
└── README_PDF.md               # This file
```

## Customization

To modify the PDF styling, edit the CSS in `generate_pdf.py` or the styles in `generate_simple_pdf.py`.

## Support

If you encounter any issues:
1. Try the simple PDF generator first
2. Check Python and dependency versions
3. Ensure the analysis.md file exists
4. Check file permissions

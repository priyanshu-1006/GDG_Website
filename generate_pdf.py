#!/usr/bin/env python3
"""
GDG Website Analysis PDF Generator
Converts the analysis.md file to a professional PDF document
"""

import os
import sys
from pathlib import Path
from datetime import datetime
import markdown
import pdfkit
from jinja2 import Template

def read_markdown_file(file_path):
    """Read the markdown file content"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except FileNotFoundError:
        print(f"Error: File {file_path} not found")
        sys.exit(1)

def convert_markdown_to_html(markdown_content):
    """Convert markdown to HTML with extensions"""
    md = markdown.Markdown(
        extensions=[
            'codehilite',
            'tables',
            'toc',
            'fenced_code',
            'attr_list'
        ],
        extension_configs={
            'codehilite': {
                'css_class': 'highlight',
                'use_pygments': True
            },
            'toc': {
                'permalink': True
            }
        }
    )
    return md.convert(markdown_content)

def create_html_template():
    """Create a professional HTML template for the PDF"""
    return """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GDG Website Analysis - {{ title }}</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background: #ffffff;
            font-size: 11px;
        }
        
        .container {
            max-width: 210mm;
            margin: 0 auto;
            padding: 20px;
        }
        
        /* Header Styles */
        .document-header {
            border-bottom: 3px solid #4285F4;
            padding-bottom: 20px;
            margin-bottom: 30px;
            text-align: center;
        }
        
        .document-title {
            font-size: 28px;
            font-weight: 700;
            color: #1a73e8;
            margin-bottom: 10px;
        }
        
        .document-subtitle {
            font-size: 16px;
            color: #5f6368;
            font-weight: 400;
        }
        
        .document-meta {
            margin-top: 15px;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 8px;
            font-size: 10px;
            color: #5f6368;
        }
        
        /* Headings */
        h1 {
            font-size: 24px;
            font-weight: 700;
            color: #1a73e8;
            margin: 30px 0 15px 0;
            border-bottom: 2px solid #e8eaed;
            padding-bottom: 8px;
            page-break-after: avoid;
        }
        
        h2 {
            font-size: 20px;
            font-weight: 600;
            color: #34a853;
            margin: 25px 0 12px 0;
            page-break-after: avoid;
        }
        
        h3 {
            font-size: 16px;
            font-weight: 600;
            color: #ea4335;
            margin: 20px 0 10px 0;
            page-break-after: avoid;
        }
        
        h4 {
            font-size: 14px;
            font-weight: 600;
            color: #fbbc04;
            margin: 15px 0 8px 0;
            page-break-after: avoid;
        }
        
        h5, h6 {
            font-size: 12px;
            font-weight: 600;
            color: #5f6368;
            margin: 12px 0 6px 0;
            page-break-after: avoid;
        }
        
        /* Paragraphs and Text */
        p {
            margin-bottom: 12px;
            text-align: justify;
            orphans: 3;
            widows: 3;
        }
        
        strong {
            font-weight: 600;
            color: #1a1a1a;
        }
        
        em {
            font-style: italic;
            color: #5f6368;
        }
        
        /* Lists */
        ul, ol {
            margin: 12px 0 12px 20px;
            padding-left: 15px;
        }
        
        li {
            margin-bottom: 6px;
            line-height: 1.5;
        }
        
        li ul, li ol {
            margin: 6px 0 6px 15px;
        }
        
        /* Code Blocks */
        code {
            font-family: 'JetBrains Mono', 'Consolas', 'Monaco', monospace;
            background: #f1f3f4;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 10px;
            color: #d93025;
            border: 1px solid #e8eaed;
        }
        
        pre {
            background: #f8f9fa;
            border: 1px solid #e8eaed;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            overflow-x: auto;
            font-family: 'JetBrains Mono', monospace;
            font-size: 9px;
            line-height: 1.4;
            page-break-inside: avoid;
        }
        
        pre code {
            background: none;
            padding: 0;
            border: none;
            color: #1a1a1a;
        }
        
        /* Tables */
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
            background: white;
            border: 1px solid #e8eaed;
            border-radius: 8px;
            overflow: hidden;
            page-break-inside: avoid;
        }
        
        th, td {
            padding: 8px 12px;
            text-align: left;
            border-bottom: 1px solid #e8eaed;
            font-size: 10px;
        }
        
        th {
            background: #f8f9fa;
            font-weight: 600;
            color: #1a73e8;
        }
        
        tr:last-child td {
            border-bottom: none;
        }
        
        /* Blockquotes */
        blockquote {
            border-left: 4px solid #4285f4;
            padding: 10px 15px;
            margin: 15px 0;
            background: #f8f9fa;
            font-style: italic;
            color: #5f6368;
            border-radius: 0 8px 8px 0;
        }
        
        /* Special Sections */
        .highlight-box {
            background: linear-gradient(135deg, #f8f9fa 0%, #e8f0fe 100%);
            border: 1px solid #4285f4;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            page-break-inside: avoid;
        }
        
        .warning-box {
            background: #fef7e0;
            border: 1px solid #fbbc04;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            page-break-inside: avoid;
        }
        
        .success-box {
            background: #e6f4ea;
            border: 1px solid #34a853;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            page-break-inside: avoid;
        }
        
        /* Links */
        a {
            color: #1a73e8;
            text-decoration: none;
            border-bottom: 1px solid transparent;
        }
        
        a:hover {
            border-bottom-color: #1a73e8;
        }
        
        /* Page Breaks */
        .page-break {
            page-break-before: always;
        }
        
        .no-break {
            page-break-inside: avoid;
        }
        
        /* Footer */
        .document-footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e8eaed;
            text-align: center;
            font-size: 10px;
            color: #5f6368;
        }
        
        /* Print Styles */
        @media print {
            body {
                font-size: 10px;
                line-height: 1.4;
            }
            
            .container {
                padding: 15px;
            }
            
            h1 {
                font-size: 20px;
            }
            
            h2 {
                font-size: 16px;
            }
            
            h3 {
                font-size: 14px;
            }
            
            pre {
                font-size: 8px;
            }
            
            .document-header {
                margin-bottom: 20px;
            }
        }
        
        /* Specific styling for technology stacks */
        .tech-stack {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin: 15px 0;
        }
        
        .tech-category {
            background: #f8f9fa;
            border-radius: 8px;
            padding: 12px;
            border: 1px solid #e8eaed;
        }
        
        .tech-category h4 {
            color: #1a73e8;
            margin-bottom: 8px;
            font-size: 12px;
        }
        
        /* Emoji and Icons */
        .emoji {
            font-size: 1.2em;
            margin-right: 5px;
        }
        
        /* Architecture diagrams */
        .architecture-diagram {
            background: #f8f9fa;
            border: 2px solid #e8eaed;
            border-radius: 8px;
            padding: 15px;
            margin: 15px 0;
            font-family: 'JetBrains Mono', monospace;
            font-size: 9px;
            line-height: 1.3;
            page-break-inside: avoid;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="document-header">
            <h1 class="document-title">GDG Website Analysis Report</h1>
            <p class="document-subtitle">Comprehensive Code Analysis & Version 2.0 Roadmap</p>
            <div class="document-meta">
                <strong>Generated on:</strong> {{ date }}<br>
                <strong>Project:</strong> GDG Website 2025 - Google Developer Group on Campus MMMUT<br>
                <strong>Repository:</strong> priyanshu-1006/GDG-WEBSITE-2025
            </div>
        </div>
        
        {{ content }}
        
        <div class="document-footer">
            <p><strong>Document generated automatically from analysis.md</strong></p>
            <p>© {{ year }} GDG on Campus MMMUT - All rights reserved</p>
            <p>This document contains technical analysis and recommendations for the GDG Website project</p>
        </div>
    </div>
</body>
</html>
"""

def generate_pdf(markdown_file, output_file):
    """Generate PDF from markdown file"""
    print(f"Reading markdown file: {markdown_file}")
    markdown_content = read_markdown_file(markdown_file)
    
    print("Converting markdown to HTML...")
    html_content = convert_markdown_to_html(markdown_content)
    
    print("Creating HTML template...")
    template = Template(create_html_template())
    
    # Generate the complete HTML
    current_date = datetime.now().strftime("%B %d, %Y")
    current_year = datetime.now().year
    
    final_html = template.render(
        content=html_content,
        title="GDG Website Analysis",
        date=current_date,
        year=current_year
    )
    
    # PDF generation options
    options = {
        'page-size': 'A4',
        'margin-top': '0.75in',
        'margin-right': '0.75in',
        'margin-bottom': '0.75in',
        'margin-left': '0.75in',
        'encoding': "UTF-8",
        'no-outline': None,
        'enable-local-file-access': None,
        'print-media-type': None,
        'disable-smart-shrinking': None,
        'footer-center': '[page] of [topage]',
        'footer-font-size': '8',
        'footer-spacing': '5',
        'header-center': 'GDG Website Analysis Report',
        'header-font-size': '8',
        'header-spacing': '5'
    }
    
    print(f"Generating PDF: {output_file}")
    try:
        pdfkit.from_string(final_html, output_file, options=options)
        print(f"✅ PDF generated successfully: {output_file}")
        
        # Get file size
        file_size = os.path.getsize(output_file)
        file_size_mb = file_size / (1024 * 1024)
        print(f"📄 File size: {file_size_mb:.2f} MB")
        
    except Exception as e:
        print(f"❌ Error generating PDF: {e}")
        print("\nTroubleshooting:")
        print("1. Make sure wkhtmltopdf is installed")
        print("2. On Windows: Download from https://wkhtmltopdf.org/downloads.html")
        print("3. On macOS: brew install wkhtmltopdf")
        print("4. On Linux: sudo apt-get install wkhtmltopdf")
        sys.exit(1)

def main():
    """Main function"""
    print("🚀 GDG Website Analysis PDF Generator")
    print("=" * 50)
    
    # File paths
    current_dir = Path(__file__).parent
    markdown_file = current_dir / "analysis.md"
    output_file = current_dir / f"GDG_Website_Analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    
    # Check if markdown file exists
    if not markdown_file.exists():
        print(f"❌ Error: {markdown_file} not found")
        print("Please make sure the analysis.md file is in the same directory as this script")
        sys.exit(1)
    
    # Generate PDF
    generate_pdf(markdown_file, output_file)
    
    print("\n✨ Process completed successfully!")
    print(f"📍 PDF location: {output_file.absolute()}")

if __name__ == "__main__":
    main()

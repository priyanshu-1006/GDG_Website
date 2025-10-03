#!/usr/bin/env python3
"""
Simple PDF Generator for GDG Website Analysis
Alternative method using reportlab (no external dependencies)
"""

import os
import sys
import re
from datetime import datetime
from pathlib import Path

try:
    from reportlab.lib.pagesizes import A4, letter
    from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import inch
    from reportlab.lib import colors
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
except ImportError:
    print("❌ ReportLab not found. Installing...")
    os.system("pip install reportlab")
    try:
        from reportlab.lib.pagesizes import A4, letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import inch
        from reportlab.lib import colors
        from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
    except ImportError:
        print("❌ Failed to install ReportLab. Please install manually: pip install reportlab")
        sys.exit(1)

def read_markdown_file(file_path):
    """Read the markdown file content"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read()
    except FileNotFoundError:
        print(f"Error: File {file_path} not found")
        sys.exit(1)

def parse_markdown_to_elements(content):
    """Parse markdown content to reportlab elements"""
    elements = []
    lines = content.split('\n')
    
    # Define styles
    styles = getSampleStyleSheet()
    
    # Custom styles
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        spaceAfter=20,
        textColor=colors.HexColor('#1a73e8'),
        alignment=TA_CENTER
    )
    
    heading1_style = ParagraphStyle(
        'CustomHeading1',
        parent=styles['Heading1'],
        fontSize=18,
        spaceAfter=12,
        spaceBefore=20,
        textColor=colors.HexColor('#1a73e8'),
        borderWidth=1,
        borderColor=colors.HexColor('#e8eaed'),
        borderPadding=5
    )
    
    heading2_style = ParagraphStyle(
        'CustomHeading2',
        parent=styles['Heading2'],
        fontSize=16,
        spaceAfter=10,
        spaceBefore=15,
        textColor=colors.HexColor('#34a853')
    )
    
    heading3_style = ParagraphStyle(
        'CustomHeading3',
        parent=styles['Heading3'],
        fontSize=14,
        spaceAfter=8,
        spaceBefore=12,
        textColor=colors.HexColor('#ea4335')
    )
    
    code_style = ParagraphStyle(
        'Code',
        parent=styles['Code'],
        fontSize=9,
        fontName='Courier',
        backgroundColor=colors.HexColor('#f8f9fa'),
        borderWidth=1,
        borderColor=colors.HexColor('#e8eaed'),
        borderPadding=5,
        leftIndent=10,
        rightIndent=10
    )
    
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['Normal'],
        fontSize=11,
        spaceAfter=6,
        alignment=TA_JUSTIFY,
        leftIndent=0,
        rightIndent=0
    )
    
    # Add title page
    elements.append(Spacer(1, 2*inch))
    elements.append(Paragraph("GDG Website Analysis Report", title_style))
    elements.append(Spacer(1, 0.5*inch))
    elements.append(Paragraph("Comprehensive Code Analysis & Version 2.0 Roadmap", heading2_style))
    elements.append(Spacer(1, 0.3*inch))
    
    # Add metadata
    metadata = [
        f"<b>Generated on:</b> {datetime.now().strftime('%B %d, %Y')}",
        "<b>Project:</b> GDG Website 2025 - Google Developer Group on Campus MMMUT",
        "<b>Repository:</b> priyanshu-1006/GDG-WEBSITE-2025"
    ]
    
    for meta in metadata:
        elements.append(Paragraph(meta, body_style))
    
    elements.append(PageBreak())
    
    # Parse content
    i = 0
    in_code_block = False
    code_block_content = []
    
    while i < len(lines):
        line = lines[i].strip()
        
        # Handle code blocks
        if line.startswith('```'):
            if in_code_block:
                # End of code block
                if code_block_content:
                    code_text = '\n'.join(code_block_content)
                    elements.append(Paragraph(f"<pre>{code_text}</pre>", code_style))
                    elements.append(Spacer(1, 12))
                code_block_content = []
                in_code_block = False
            else:
                # Start of code block
                in_code_block = True
        elif in_code_block:
            code_block_content.append(line)
        
        # Handle headings
        elif line.startswith('# ') and not in_code_block:
            text = line[2:].strip()
            if text:
                elements.append(Paragraph(text, heading1_style))
        
        elif line.startswith('## ') and not in_code_block:
            text = line[3:].strip()
            if text:
                elements.append(Paragraph(text, heading2_style))
        
        elif line.startswith('### ') and not in_code_block:
            text = line[4:].strip()
            if text:
                elements.append(Paragraph(text, heading3_style))
        
        # Handle lists
        elif line.startswith('- ') and not in_code_block:
            text = line[2:].strip()
            if text:
                # Clean up markdown formatting
                text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', text)
                text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
                text = re.sub(r'`(.*?)`', r'<font name="Courier">\1</font>', text)
                elements.append(Paragraph(f"• {text}", body_style))
        
        # Handle regular paragraphs
        elif line and not line.startswith('#') and not in_code_block:
            # Skip empty lines and special markdown syntax
            if not line.startswith('---') and not line.startswith('```'):
                # Clean up markdown formatting
                text = re.sub(r'\*\*(.*?)\*\*', r'<b>\1</b>', line)
                text = re.sub(r'\*(.*?)\*', r'<i>\1</i>', text)
                text = re.sub(r'`(.*?)`', r'<font name="Courier">\1</font>', text)
                
                # Handle inline code
                if '`' in text:
                    text = re.sub(r'`([^`]+)`', r'<font name="Courier" color="#d93025">\1</font>', text)
                
                elements.append(Paragraph(text, body_style))
        
        # Add spacing after certain elements
        elif not line and not in_code_block:
            elements.append(Spacer(1, 6))
        
        i += 1
    
    return elements

def generate_simple_pdf(markdown_file, output_file):
    """Generate PDF using reportlab"""
    print(f"Reading markdown file: {markdown_file}")
    content = read_markdown_file(markdown_file)
    
    print("Creating PDF document...")
    doc = SimpleDocTemplate(
        str(output_file),
        pagesize=A4,
        rightMargin=72,
        leftMargin=72,
        topMargin=72,
        bottomMargin=72
    )
    
    print("Parsing markdown content...")
    elements = parse_markdown_to_elements(content)
    
    print(f"Building PDF: {output_file}")
    try:
        doc.build(elements)
        print(f"✅ PDF generated successfully: {output_file}")
        
        # Get file size
        file_size = os.path.getsize(output_file)
        file_size_mb = file_size / (1024 * 1024)
        print(f"📄 File size: {file_size_mb:.2f} MB")
        
    except Exception as e:
        print(f"❌ Error generating PDF: {e}")
        sys.exit(1)

def main():
    """Main function"""
    print("🚀 GDG Website Analysis PDF Generator (Simple Version)")
    print("=" * 60)
    
    # File paths
    current_dir = Path(__file__).parent
    markdown_file = current_dir / "analysis.md"
    output_file = current_dir / f"GDG_Website_Analysis_Simple_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    
    # Check if markdown file exists
    if not markdown_file.exists():
        print(f"❌ Error: {markdown_file} not found")
        print("Please make sure the analysis.md file is in the same directory as this script")
        sys.exit(1)
    
    # Generate PDF
    generate_simple_pdf(markdown_file, output_file)
    
    print("\n✨ Process completed successfully!")
    print(f"📍 PDF location: {output_file.absolute()}")
    print("\nNote: This is a simplified PDF version. For enhanced formatting,")
    print("use the main generate_pdf.py script with wkhtmltopdf installed.")

if __name__ == "__main__":
    main()

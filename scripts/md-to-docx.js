/**
 * Markdown → Word (.docx) 转换脚本
 * 将 MRO 设计文档和市场调研报告转为 Word 格式
 */
const fs = require('fs');
const path = require('path');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, AlignmentType, BorderStyle, ShadingType, PageOrientation, Header, Footer,
  TabStopType, TabStopPosition } = require('docx');
const MarkdownIt = require('markdown-it');

const md = new MarkdownIt({ html: true });

// ============ 解析 Markdown 为结构化节点 ============
function parseMdToNodes(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const tokens = md.parse(content, {});
  const nodes = [];
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];

    if (token.type === 'heading_open') {
      const level = parseInt(token.tag.replace('h', ''));
      i++;
      const text = tokens[i]?.content || '';
      i += 2; // skip heading_close
      nodes.push({ type: 'heading', level, text });
    }
    else if (token.type === 'table_open') {
      i++;
      const rows = [];
      // thead
      if (tokens[i]?.type === 'thead_open') {
        i++; // thead_open
        i++; // tr_open
        const headerCells = [];
        while (tokens[i] && tokens[i].type !== 'tr_close') {
          if (tokens[i].type === 'inline') {
            headerCells.push(tokens[i].content);
          }
          i++;
        }
        i++; // tr_close
        i++; // thead_close
        rows.push(headerCells);
      }
      // tbody
      if (tokens[i]?.type === 'tbody_open') {
        i++; // tbody_open
        while (tokens[i] && tokens[i].type !== 'tbody_close') {
          if (tokens[i].type === 'tr_open') {
            i++;
            const cells = [];
            while (tokens[i] && tokens[i].type !== 'tr_close') {
              if (tokens[i].type === 'inline') {
                cells.push(tokens[i].content);
              }
              i++;
            }
            i++; // tr_close
            if (cells.length > 0) rows.push(cells);
          } else {
            i++;
          }
        }
        i++; // tbody_close
      }
      i++; // table_close
      nodes.push({ type: 'table', rows });
    }
    else if (token.type === 'code_block' || token.type === ' fence') {
      const code = token.content || '';
      i++;
      nodes.push({ type: 'code', text: code });
    }
    else if (token.type === 'fence') {
      nodes.push({ type: 'code', text: token.content || '' });
      i++;
    }
    else if (token.type === 'paragraph_open') {
      i++;
      // collect inline tokens
      let text = '';
      const runs = [];
      while (tokens[i] && tokens[i].type !== 'paragraph_close') {
        if (tokens[i].type === 'inline') {
          // Handle inline children for bold/italic
          for (const child of tokens[i].children || []) {
            if (child.type === 'text' || child.type === 'code_inline') {
              runs.push({ text: child.content, bold: false });
            } else if (child.type === 'strong_open') {
              // mark next text as bold
              runs._nextBold = true;
            } else if (child.type === 'softbreak' || child.type === 'hardbreak') {
              runs.push({ text: '\n', bold: false });
            }
          }
          text = tokens[i].content;
        } else if (tokens[i].type === 'image') {
          // skip images
        }
        i++;
      }
      i++; // paragraph_close
      // Post-process bold markers
      let inBold = false;
      const finalRuns = [];
      for (let ri = 0; ri < runs.length; ri++) {
        if (runs[ri] === undefined) continue;
        finalRuns.push(runs[ri]);
      }
      nodes.push({
        type: 'paragraph',
        text: text,
        runs: finalRuns.length > 0 ? finalRuns : null
      });
    }
    else if (token.type === 'hr') {
      nodes.push({ type: 'hr' });
      i++;
    }
    else if (token.type === 'blockquote_open') {
      i++;
      let text = '';
      while (tokens[i] && tokens[i].type !== 'blockquote_close') {
        if (tokens[i].type === 'inline') {
          text += tokens[i].content + '\n';
        }
        i++;
      }
      i++; // blockquote_close
      nodes.push({ type: 'blockquote', text: text.trim() });
    }
    else if (token.type === 'bullet_list_open' || token.type === 'ordered_list_open') {
      const isOrdered = token.type === 'ordered_list_open';
      i++;
      const items = [];
      while (tokens[i] && tokens[i].type !== 'bullet_list_close' && tokens[i].type !== 'ordered_list_close') {
        if (tokens[i].type === 'list_item_open') {
          i++;
          let itemText = '';
          while (tokens[i] && tokens[i].type !== 'list_item_close') {
            if (tokens[i].type === 'inline') {
              itemText += tokens[i].content;
            }
            i++;
          }
          i++; // list_item_close
          if (itemText) items.push(itemText);
        } else {
          i++;
        }
      }
      i++; // list_close
      nodes.push({ type: 'list', ordered: isOrdered, items });
    }
    else {
      i++;
    }
  }

  return nodes;
}

// ============ 将节点转为 docx 元素 ============

const FONT_CN = '微软雅黑';
const FONT_EN = 'Calibri';

function textRun(text, opts = {}) {
  return new TextRun({
    text: text,
    bold: opts.bold || false,
    size: opts.size || 21, // 10.5pt
    font: { name: FONT_CN, eastAsia: FONT_CN, ascii: FONT_EN, hAnsi: FONT_EN },
    color: opts.color,
    break: opts.break,
  });
}

function headingParagraph(text, level) {
  const sizeMap = { 1: 36, 2: 30, 3: 26, 4: 24, 5: 22 };
  const size = sizeMap[level] || 22;
  const headingLevelMap = {
    1: HeadingLevel.HEADING_1,
    2: HeadingLevel.HEADING_2,
    3: HeadingLevel.HEADING_3,
    4: HeadingLevel.HEADING_4,
    5: HeadingLevel.HEADING_5,
  };
  return new Paragraph({
    heading: headingLevelMap[level] || HeadingLevel.HEADING_5,
    spacing: { before: 240, after: 120 },
    children: [textRun(text, { bold: true, size })],
  });
}

function paragraphNode(node) {
  const text = node.text || '';
  if (!text.trim()) {
    return new Paragraph({ spacing: { after: 60 } });
  }
  // Parse bold markers: **text**
  const parts = [];
  const regex = /\*\*(.+?)\*\*/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(textRun(text.slice(lastIndex, match.index)));
    }
    parts.push(textRun(match[1], { bold: true }));
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push(textRun(text.slice(lastIndex)));
  }

  return new Paragraph({
    spacing: { after: 80 },
    children: parts.length > 0 ? parts : [textRun(text)],
  });
}

function tableNode(node) {
  const rows = node.rows;
  if (rows.length === 0) return [];

  const colCount = rows[0].length;
  const tableRows = rows.map((row, rowIdx) => {
    const cells = row.map(cell => {
      const text = (cell || '').replace(/\*\*/g, '');
      return new TableCell({
        children: [new Paragraph({
          children: [textRun(text, { size: 18, bold: rowIdx === 0 })],
          spacing: { before: 40, after: 40 },
        })],
        width: { size: Math.floor(9000 / colCount), type: WidthType.DXA },
        shading: rowIdx === 0 ? {
          type: ShadingType.SOLID,
          color: '2E4057',
          fill: '2E4057',
        } : undefined,
      });
    });
    // Pad cells if row is shorter than header
    while (cells.length < colCount) {
      cells.push(new TableCell({
        children: [new Paragraph({ children: [textRun('')] })],
      }));
    }
    return new TableRow({ children: cells });
  });

  return [new Table({
    rows: tableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
  })];
}

function codeNode(node) {
  const lines = (node.text || '').split('\n');
  return lines.map(line => new Paragraph({
    spacing: { after: 0 },
    children: [textRun(line, { size: 16, font: { name: 'Consolas', eastAsia: 'Consolas' } })],
    shading: { type: ShadingType.SOLID, color: 'F5F5F5', fill: 'F5F5F5' },
  }));
}

function listNode(node) {
  return node.items.map((item, idx) => {
    const prefix = node.ordered ? `${idx + 1}. ` : '• ';
    return new Paragraph({
      spacing: { after: 40 },
      indent: { left: 360 },
      children: [textRun(prefix + item)],
    });
  });
}

function blockquoteNode(node) {
  const lines = (node.text || '').split('\n');
  return lines.map(line => new Paragraph({
    spacing: { after: 40 },
    indent: { left: 480 },
    border: { left: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC', space: 10 } },
    children: [textRun(line, { color: '555555', size: 20 })],
  }));
}

function nodesToDocx(nodes, title) {
  const children = [];

  // Title page
  children.push(new Paragraph({ spacing: { before: 4000 } }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [textRun(title, { bold: true, size: 44 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [textRun(`生成日期：${new Date().toISOString().split('T')[0]}`, { size: 22, color: '888888' })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [textRun('扬州人民机电 · 工业品MRO自营商城', { size: 22, color: '888888' })],
  }));
  children.push(new Paragraph({ spacing: { before: 1000 } }));
  children.push(new Paragraph({ children: [textRun('─'.repeat(60), { color: 'CCCCCC' })] }));
  children.push(new Paragraph({ spacing: { before: 600 } }));

  // Content
  for (const node of nodes) {
    switch (node.type) {
      case 'heading':
        children.push(headingParagraph(node.text, node.level));
        break;
      case 'paragraph':
        children.push(paragraphNode(node));
        break;
      case 'table':
        children.push(...tableNode(node));
        break;
      case 'code':
        children.push(...codeNode(node));
        break;
      case 'list':
        children.push(...listNode(node));
        break;
      case 'blockquote':
        children.push(...blockquoteNode(node));
        break;
      case 'hr':
        children.push(new Paragraph({
          spacing: { before: 120, after: 120 },
          children: [textRun('─'.repeat(60), { color: 'CCCCCC' })],
        }));
        break;
    }
  }

  return new Document({
    sections: [{
      properties: {
        page: {
          margin: { top: 1440, right: 1080, bottom: 1440, left: 1080 },
        },
      },
      children,
    }],
  });
}

// ============ 主流程 ============
async function main() {
  const files = [
    {
      input: 'docs/specs/2026-06-11-mro-industrial-mall-design.md',
      output: 'docs/工业品MRO自营商城-系统设计文档.docx',
      title: '工业品MRO自营商城 — 系统设计文档',
    },
    {
      input: 'docs/MRO市场调研报告.md',
      output: 'docs/MRO市场调研报告.docx',
      title: 'MRO工业品商城 — 市场调研报告',
    },
  ];

  for (const file of files) {
    console.log(`Converting: ${file.input} → ${file.output}`);
    const nodes = parseMdToNodes(file.input);
    const doc = nodesToDocx(nodes, file.title);
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(file.output, buffer);
    console.log(`  ✓ Done: ${file.output} (${(buffer.length / 1024).toFixed(1)} KB)`);
  }

  console.log('\nAll files converted successfully!');
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});

import React from 'react';
import { User, Bot } from 'lucide-react';

// Simple markdown renderer that handles the most common patterns
// without relying on react-markdown v10 API changes
const SimpleMarkdown = ({ content }) => {
  if (!content) return null;

  // Process content line by line / block by block
  const lines = content.split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      elements.push(
        <pre key={i} className="code-block">
          {lang && <span className="code-lang">{lang}</span>}
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
    }
    // Heading 1
    else if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="md-h1">{line.slice(2)}</h1>);
    }
    // Heading 2
    else if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="md-h2">{line.slice(3)}</h2>);
    }
    // Heading 3
    else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="md-h3">{line.slice(4)}</h3>);
    }
    // Unordered list item
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      const listItems = [];
      while (i < lines.length && (lines[i].startsWith('- ') || lines[i].startsWith('* '))) {
        listItems.push(<li key={i}>{inlineFormat(lines[i].slice(2))}</li>);
        i++;
      }
      elements.push(<ul key={`ul-${i}`}>{listItems}</ul>);
      continue;
    }
    // Ordered list item
    else if (/^\d+\. /.test(line)) {
      const listItems = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        listItems.push(<li key={i}>{inlineFormat(lines[i].replace(/^\d+\. /, ''))}</li>);
        i++;
      }
      elements.push(<ol key={`ol-${i}`}>{listItems}</ol>);
      continue;
    }
    // Horizontal rule
    else if (line === '---' || line === '***') {
      elements.push(<hr key={i} />);
    }
    // Empty line → spacing
    else if (line.trim() === '') {
      elements.push(<div key={i} className="md-spacer" />);
    }
    // Paragraph with inline formatting
    else {
      elements.push(<p key={i}>{inlineFormat(line)}</p>);
    }

    i++;
  }

  return <div className="markdown-body">{elements}</div>;
};

// Handle inline bold, italic, inline-code
function inlineFormat(text) {
  if (!text) return text;

  const parts = [];
  // Regex to match **bold**, *italic*, `code`, combinations
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    // Push plain text before match
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[2]) {
      // **bold**
      parts.push(<strong key={match.index}>{match[2]}</strong>);
    } else if (match[3]) {
      // *italic*
      parts.push(<em key={match.index}>{match[3]}</em>);
    } else if (match[4]) {
      // `inline code`
      parts.push(<code key={match.index}>{match[4]}</code>);
    }
    lastIndex = match.index + match[0].length;
  }

  // Push remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : text;
}

const ChatMessage = ({ message }) => {
  const isUser = message?.role === 'user';
  const content = message?.content || '';

  return (
    <div className={`message-container ${isUser ? 'user' : 'ai'}`}>
      <div className="message-content-wrapper">
        <div className={`avatar ${isUser ? 'user' : 'ai'}`}>
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>
        <div className="message-body">
          {isUser ? (
            <div style={{ whiteSpace: 'pre-wrap' }}>{content}</div>
          ) : (
            <SimpleMarkdown content={content} />
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;

import React, { useRef, useState, useEffect } from 'react';
import { checkFacts } from '../services/geminiService';
import { highlightErrors } from '../utils/textUtils';
import { FactError, TooltipState } from '../types';
import Tooltip from './Tooltip';

const Editor: React.FC = () => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState<string>('');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [lastCheckedText, setLastCheckedText] = useState<string>('');
  
  const [tooltip, setTooltip] = useState<TooltipState>({
    visible: false,
    x: 0,
    y: 0,
    error: null,
  });

  // Fact Check Function
  const runFactCheck = async (text: string) => {
      // Don't re-check if text hasn't changed significantly or is too short
      if (text.length < 10 || text === lastCheckedText) return;

      setIsChecking(true);
      try {
        const result = await checkFacts(text);
        if (result.errors.length > 0 && editorRef.current) {
          // Apply highlighting
          const currentHtml = editorRef.current.innerHTML;
          const newHtml = highlightErrors(currentHtml, result.errors);
          
          if (newHtml !== currentHtml) {
             editorRef.current.innerHTML = newHtml;

             // Move cursor to end if lost (simple fallback)
             if (editorRef.current) {
                 const range = document.createRange();
                 const selection = window.getSelection();
                 range.selectNodeContents(editorRef.current);
                 range.collapse(false);
                 selection?.removeAllRanges();
                 selection?.addRange(range);
             }
          }
        }
      } catch (error) {
        console.error("Fact check failed", error);
      } finally {
        setIsChecking(false);
        setLastCheckedText(text);
      }
  };

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const text = e.currentTarget.innerText;
    setContent(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Handle Table Command on Enter
    if (e.key === 'Enter') {
      const selection = window.getSelection();
      if (!selection || !selection.rangeCount) return;

      const range = selection.getRangeAt(0);
      const node = range.startContainer;
      
      // Check if we are in a text node and have content
      if (node.nodeType === Node.TEXT_NODE && node.textContent) {
        const textContent = node.textContent;
        // Check text specifically before cursor
        const beforeCursor = textContent.slice(0, range.startOffset);
        
        // Regex to catch "/table R,C" at the end of the text before cursor
        const match = beforeCursor.match(/\/table\s+(\d+),(\d+)\s*$/);
        
        if (match) {
          e.preventDefault(); // Prevent newline
          const rows = parseInt(match[1]);
          const cols = parseInt(match[2]);
          
          if (rows > 0 && cols > 0 && rows <= 20 && cols <= 20) {
             // Calculate range to delete (the command text)
             const matchLength = match[0].length;
             const commandRange = document.createRange();
             commandRange.setStart(node, range.startOffset - matchLength);
             commandRange.setEnd(node, range.startOffset);
             
             selection.removeAllRanges();
             selection.addRange(commandRange);
             
             // Generate Table HTML
             let html = `<table class="min-w-full border-collapse border border-gray-300 dark:border-gray-600 my-4"><tbody>`;
             for(let r=0; r<rows; r++){
                 html += `<tr>`;
                 for(let c=0; c<cols; c++){
                     html += `<td class="border border-gray-300 dark:border-gray-600 p-2 min-w-[50px]">&nbsp;</td>`;
                 }
                 html += `</tr>`;
             }
             html += `</tbody></table><p><br></p>`; // Trailing P for continuation

             document.execCommand('insertHTML', false, html);
          }
        }
      }
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (['Enter', '.', ',', ':'].includes(e.key)) {
        runFactCheck(e.currentTarget.innerText);
    }
  };

  // Tooltip Mouse Interaction
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('fact-error')) {
        const rect = target.getBoundingClientRect();
        const correction = decodeURIComponent(target.dataset.correction || '');
        const explanation = decodeURIComponent(target.dataset.explanation || '');
        
        setTooltip({
          visible: true,
          x: rect.left,
          y: rect.bottom,
          error: {
            originalText: target.innerText,
            correction,
            explanation,
          },
        });
      }
    };

    const handleClickOutside = () => {
        setTooltip(prev => ({ ...prev, visible: false }));
    };

    editor.addEventListener('mouseover', handleMouseOver);
    window.addEventListener('click', handleClickOutside);

    return () => {
      editor.removeEventListener('mouseover', handleMouseOver);
      window.removeEventListener('click', handleClickOutside);
    };
  }, []);


  return (
    <div className="max-w-4xl mx-auto my-10 relative px-4 sm:px-0">
      <div className="flex justify-between items-center mb-4 px-2">
        <h1 className="text-gray-400 dark:text-gray-500 font-medium text-sm tracking-widest uppercase">Untitled Document</h1>
        <div className="flex items-center gap-2">
           {isChecking ? (
               <span className="flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400 animate-pulse">
                   <svg className="animate-spin h-3 w-3 text-blue-600 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                   </svg>
                   Fact Checking...
               </span>
           ) : (
               <span className="flex items-center gap-2 text-xs font-medium text-green-600 dark:text-green-400">
                   <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                   Up to date
               </span>
           )}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 min-h-[800px] p-12 md:p-16 relative transition-colors duration-300">
        <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            className={`editor-content w-full h-full min-h-[700px] text-lg focus:outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300 dark:empty:before:text-gray-600 transition-colors duration-200 ${
              isChecking 
                ? 'text-blue-500/50 dark:text-blue-400/50' 
                : 'text-gray-800 dark:text-gray-200'
            }`}
            data-placeholder="Start typing your document here..."
            spellCheck={false}
        ></div>
      </div>

      <Tooltip 
        visible={tooltip.visible} 
        x={tooltip.x} 
        y={tooltip.y} 
        error={tooltip.error} 
      />
      
      <div className="fixed bottom-6 right-6 text-gray-400 dark:text-gray-600 text-xs">
         Powered by Gemini
      </div>
    </div>
  );
};

export default Editor;
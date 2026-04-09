import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { StickyNote, NoteColor, NOTE_COLORS } from '@/app/lib/useStickyNotes';
import { X } from 'lucide-react';

interface StickyPopoverProps {
  day: number;
  monthName: string;
  notes: StickyNote[];
  rect: DOMRect;
  onClose: () => void;
  onSave: (text: string, color: NoteColor) => void;
  onDeleteNote: (id: string) => void;
  isDarkMode: boolean;
}

const SWATCHES: NoteColor[] = ['Amber', 'Rose', 'Violet', 'Sky', 'Mint'];

export default function StickyPopover({
  day,
  monthName,
  notes,
  rect,
  onClose,
  onSave,
  onDeleteNote,
  isDarkMode
}: StickyPopoverProps) {
  const [text, setText] = useState('');
  const [color, setColor] = useState<NoteColor>('Amber');
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Allow clicking on habit popover to not close this, or maybe close both?
      // Typically, clicking outside closes the popover.
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        // Only close if we didn't click inside another popover (like cell)
        // For simplicity, just close on clicking outside
        if (!(e.target as Element).closest('.calendar-cell')) {
           onClose();
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleSave = () => {
    if (!text.trim()) return;
    onSave(text.trim(), color);
    setText('');
    // if reaching max, close? Or let user see it.
    if (notes.length >= 3) {
      onClose();
    }
  };

  const style = isDarkMode
    ? 'glass-card-dark bg-gray-900/80 backdrop-blur-xl border border-white/10'
    : 'glass-card bg-white/90 backdrop-blur-xl shadow-xl border border-black/5';

  return (
    <motion.div
      ref={popoverRef}
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      style={{
        position: 'absolute',
        top: rect.top - 10,
        left: rect.left + rect.width + 10, 
        // Position it to the right of the cell. Habit popover shows above/below usually.
        zIndex: 50,
      }}
      className={`p-4 rounded-2xl w-64 ${style}`}
    >
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-serif font-normal opacity-80"
          style={{
            fontFamily: 'var(--font-serif)',
            fontStyle: 'italic',
            letterSpacing: '-0.01em',
          }}>
          Notes for {monthName} {day}
        </h4>
        <button onClick={onClose} className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors">
           <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Existing Notes */}
      {notes.length > 0 && (
        <div className="mb-3 space-y-2 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
          {notes.map(note => (
            <div key={note.id} className="flex justify-between items-start gap-2 group">
              <div className="flex items-start gap-2">
                <div 
                  className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                  style={{ backgroundColor: NOTE_COLORS[note.color] }}
                />
                <span className="text-xs leading-relaxed opacity-90 font-sans"
                  style={{ fontFamily: 'var(--font-sans)' }}>
                  {note.text}
                </span>
              </div>
              <button 
                onClick={() => onDeleteNote(note.id)}
                className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 hover:text-red-400"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* New Note Input */}
      {notes.length < 4 ? (
        <div className="space-y-3">
          <input
            autoFocus
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Add a task or reminder..."
            className={`w-full text-sm px-3 py-2 rounded-lg outline-none transition-colors border ${
              isDarkMode 
                ? 'bg-black/20 focus:bg-black/40 border-white/5 focus:border-white/20' 
                : 'bg-white/50 focus:bg-white/80 border-black/5 focus:border-black/10'
            }`}
          />
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {SWATCHES.map(swatch => (
                <button
                  key={swatch}
                  onClick={() => setColor(swatch)}
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition-transform ${color === swatch ? 'scale-110 ring-2 ring-offset-1 dark:ring-offset-gray-900 border-none' : 'border border-black/10 dark:border-white/10 hover:scale-105'}`}
                  style={{ backgroundColor: NOTE_COLORS[swatch], '--tw-ring-color': NOTE_COLORS[swatch] } as React.CSSProperties}
                />
              ))}
            </div>
            <button
              onClick={handleSave}
              disabled={!text.trim()}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 disabled:opacity-50 transition-colors"
            >
              Save
            </button>
          </div>
        </div>
      ) : (
        <div className="text-xs text-center opacity-50 py-2 border-t border-black/5 dark:border-white/5">
          Maximum 4 notes reached
        </div>
      )}
    </motion.div>
  );
}

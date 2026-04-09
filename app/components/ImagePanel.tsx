'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload } from 'lucide-react';
import ZodiacCanvas from './ZodiacCanvas';

interface ImagePanelProps {
  isDarkMode: boolean;
  month: number;
  monthName: string;
}

export default function ImagePanel({
  isDarkMode,
  month,
}: ImagePanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Image too large — please use a file under 10MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setUploadedImage(dataUrl);
      try {
        localStorage.setItem('uploadedCalendarImage', dataUrl);
      } catch (err) {
        alert('Image too large to save — it will reset on refresh');
      }
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const clearUpload = () => {
    setUploadedImage(null);
    localStorage.removeItem('uploadedCalendarImage');
  };

  useEffect(() => {
    const savedUpload = localStorage.getItem('uploadedCalendarImage');
    if (savedUpload) {
      setUploadedImage(savedUpload);
    }
  }, []);

  return (
    <div className="space-y-3">
      {/* Zodiac Canvas — explicit height so the canvas has something to fill */}
      <motion.div
        whileHover={{ y: -5, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300 }}
        className="glow-on-hover"
        style={{
          width: '100%',
          height: '320px',        // ← explicit height: canvas needs this to measure offsetHeight
          display: 'block',       // ← not inline, no baseline gap
          borderRadius: '16px',
          overflow: 'hidden',     // ← clip canvas to rounded corners here too
        }}
      >
        <ZodiacCanvas
          month={month}
          isDarkMode={isDarkMode}
          uploadedImage={uploadedImage}
          onRemoveUpload={clearUpload}
        />
      </motion.div>

      {/* Upload Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleUploadClick}
        className="w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white transition-all"
      >
        <Upload className="w-4 h-4" />
        📁 Upload Your Image
      </motion.button>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Camera, Check, AlertCircle, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

// Mock images representing leaf diseases for simulation
const MOCK_LEAF_SAMPLES = [
  'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&w=400&q=80', // Tomato blight look
  'https://images.unsplash.com/photo-1598902108854-10e335adac99?auto=format&fit=crop&w=400&q=80', // Cotton leaf look
  'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=400&q=80'  // General leaf look
];

const PestUpload = ({ onDetectStart, onDetectSuccess, isLoading }) => {
  const { t } = useLanguage();
  const [dragActive, setDragActive] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current.click();
  };

  const processFile = (file) => {
    // Check if image
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target.result);
      runDetection();
    };
    reader.readAsDataURL(file);
  };

  const simulateCameraCapture = () => {
    // Choose a random leaf sample image to simulate camera captures
    const randomSample = MOCK_LEAF_SAMPLES[Math.floor(Math.random() * MOCK_LEAF_SAMPLES.length)];
    setPreviewImage(randomSample);
    runDetection();
  };

  const runDetection = () => {
    onDetectStart();
    setTimeout(() => {
      onDetectSuccess();
    }, 2500); // 2.5s scan duration
  };

  const resetScanner = () => {
    setPreviewImage(null);
  };

  return (
    <div className="bg-white border border-earth-sand/30 rounded-2xl p-6 md:p-8 shadow-organic">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />

      {!previewImage ? (
        // Drag & Drop Area
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center min-h-[260px] text-center transition-all duration-300 ${
            dragActive
              ? 'border-earth-terracotta bg-earth-sand/10'
              : 'border-earth-sand/50 hover:border-earth-terracotta bg-slate-50'
          }`}
        >
          <div className="h-16 w-16 rounded-full bg-earth-sand/15 border border-earth-sand/20 flex items-center justify-center text-earth-terracotta mb-4">
            <UploadCloud className="h-8 w-8" />
          </div>

          <p className="text-sm font-bold text-sky-deepGreen max-w-xs mb-2">
            {t('dragDrop')}
          </p>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-6">
            Supported files: JPG, PNG, WEBP
          </span>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={triggerFileSelect}
              type="button"
              className="px-5 py-2.5 rounded-xl bg-earth-terracotta hover:bg-earth-terracotta/90 text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
            >
              Browse Files
            </button>
            
            <button
              onClick={simulateCameraCapture}
              type="button"
              className="px-5 py-2.5 rounded-xl border border-sky-deepGreen/30 hover:bg-earth-sand/10 text-sky-deepGreen font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
            >
              <Camera className="h-4 w-4" />
              <span>{t('cameraCapture').split(' ')[0]} Camera</span>
            </button>
          </div>
        </div>
      ) : (
        // Preview & Scan Overlay Area
        <div className="relative rounded-2xl overflow-hidden min-h-[260px] bg-black/5 flex items-center justify-center p-2 border border-earth-sand/30">
          <img
            src={previewImage}
            alt="Uploaded crop diagnostic preview"
            className="max-h-[300px] w-auto rounded-xl object-contain shadow-sm"
          />

          {/* Animated scan line overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-sky-deepGreen/10 flex flex-col items-center justify-center">
              {/* Laser Scan Line */}
              <div className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_#10b981] animate-scan" />
              
              {/* Blur panel */}
              <div className="glass-panel px-4 py-2.5 rounded-xl flex items-center gap-2 border border-sky-lightGreen/30 shadow-md">
                <RefreshCw className="h-4 w-4 text-sky-deepGreen animate-spin" />
                <span className="text-xs font-bold text-sky-deepGreen">{t('scanActive')}</span>
              </div>
            </div>
          )}

          {/* Action trigger after analysis complete */}
          {!isLoading && (
            <button
              onClick={resetScanner}
              className="absolute bottom-4 right-4 bg-white/95 text-slate-700 hover:bg-slate-100 rounded-xl p-2.5 shadow-md flex items-center gap-1 text-xs font-bold transition-colors"
            >
              <Camera className="h-4 w-4" />
              <span>Diagnose Another</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PestUpload;

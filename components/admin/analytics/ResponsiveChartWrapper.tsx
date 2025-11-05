'use client';

import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2, Download, Info } from 'lucide-react';

interface ResponsiveChartWrapperProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  fullscreenEnabled?: boolean;
  downloadEnabled?: boolean;
  onDownload?: () => void;
  infoContent?: string;
}

export function ResponsiveChartWrapper({
  title,
  description,
  children,
  className = '',
  fullscreenEnabled = true,
  downloadEnabled = false,
  onDownload,
  infoContent
}: ResponsiveChartWrapperProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const handleDownload = () => {
    if (onDownload) {
      onDownload();
    } else {
      // Default download functionality - capture as image
      const chartElement = document.querySelector('.recharts-wrapper');
      if (chartElement) {
        // Implementation for chart download would go here
        console.log('Download chart functionality would be implemented here');
      }
    }
  };

  return (
    <>
      <div className={`bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-300 ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex-1">
            <h3 className={`font-semibold text-gray-800 ${isMobile ? 'text-base' : 'text-lg'}`}>
              {title}
            </h3>
            {description && (
              <p className={`text-gray-600 mt-1 ${isMobile ? 'text-xs' : 'text-sm'}`}>
                {description}
              </p>
            )}
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {infoContent && (
              <button
                onClick={() => setShowInfo(!showInfo)}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="More info"
              >
                <Info className="w-4 h-4" />
              </button>
            )}
            
            {downloadEnabled && (
              <button
                onClick={handleDownload}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Download chart"
              >
                <Download className="w-4 h-4" />
              </button>
            )}
            
            {fullscreenEnabled && !isMobile && (
              <button
                onClick={toggleFullscreen}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Info Panel */}
        {showInfo && infoContent && (
          <div className="p-4 bg-blue-50 border-b border-gray-100">
            <p className="text-sm text-blue-800">{infoContent}</p>
          </div>
        )}

        {/* Chart Content */}
        <div className="p-4">
          <div className={`transition-all duration-300 ${
            isFullscreen ? 'h-[80vh]' : isMobile ? 'h-64' : 'h-80'
          }`}>
            {children}
          </div>
        </div>
      </div>

      {/* Fullscreen Modal */}
      {isFullscreen && (
        <div className="fixed inset-0 z-50 bg-white">
          <div className="h-full flex flex-col">
            {/* Fullscreen Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
                {description && (
                  <p className="text-gray-600 mt-1">{description}</p>
                )}
              </div>
              <button
                onClick={toggleFullscreen}
                className="p-3 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Minimize2 className="w-6 h-6" />
              </button>
            </div>

            {/* Fullscreen Content */}
            <div className="flex-1 p-6">
              <div className="h-full">
                {children}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
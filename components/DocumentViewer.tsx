import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { 
    ZoomIn, ZoomOut, Maximize2, RotateCcw, 
    ChevronLeft, ChevronRight, Download, Printer
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface DocumentViewerProps {
    children: React.ReactNode;
    onDownload?: () => void;
    onPrint?: () => void;
    totalPages?: number;
    currentPage?: number;
    onPageChange?: (page: number) => void;
    className?: string;
}

export interface DocumentViewerRef {
    getDocumentElement: () => HTMLElement | null;
    resetZoom: () => void;
    fitToWidth: () => void;
    fitToPage: () => void;
}

type ZoomMode = 'fit-width' | 'fit-page' | 'custom';

const MIN_ZOOM = 25;
const MAX_ZOOM = 200;
const DEFAULT_ZOOM = 100;
const ZOOM_STEP = 5;

export const DocumentViewer = forwardRef<DocumentViewerRef, DocumentViewerProps>(({
    children,
    onDownload,
    onPrint,
    totalPages = 1,
    currentPage = 1,
    onPageChange,
    className = ''
}, ref) => {
    const [zoom, setZoom] = useState(DEFAULT_ZOOM);
    const [zoomMode, setZoomMode] = useState<ZoomMode>('fit-page');
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [documentSize, setDocumentSize] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const documentRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null); // Ref for the actual invoice content
    const isPinchingRef = useRef(false);
    const lastPinchDistanceRef = useRef(0);

    // Calculate container size on mount and resize
    useEffect(() => {
        const updateContainerSize = () => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                setContainerSize({ width: rect.width, height: rect.height });
            }
        };

        updateContainerSize();
        window.addEventListener('resize', updateContainerSize);
        return () => window.removeEventListener('resize', updateContainerSize);
    }, []);

    // Calculate document size using ResizeObserver for accurate measurements
    useEffect(() => {
        const contentElement = contentRef.current?.firstElementChild as HTMLElement;
        if (!contentElement) return;

        const updateDocumentSize = () => {
            // Use offsetWidth/Height for actual rendered size
            const width = contentElement.offsetWidth || 0;
            const height = contentElement.offsetHeight || 0;
            setDocumentSize({ width, height });
        };

        // Initial measurement
        updateDocumentSize();

        // Use ResizeObserver for dynamic updates
        const resizeObserver = new ResizeObserver(() => {
            updateDocumentSize();
        });

        resizeObserver.observe(contentElement);

        return () => {
            resizeObserver.disconnect();
        };
    }, [children]);

    const calculateFitZoom = useCallback((mode?: ZoomMode) => {
        if (!containerRef.current || !documentRef.current || !documentSize.width) return;

        const fitMode = mode || zoomMode;
        const containerRect = containerRef.current.getBoundingClientRect();
        const padding = 80; // Padding for controls and margins

        if (fitMode === 'fit-width') {
            const availableWidth = containerRect.width - padding;
            // Account for current zoom when calculating
            const baseWidth = documentSize.width;
            const scale = (availableWidth / baseWidth) * 100;
            setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.floor(scale))));
        } else if (fitMode === 'fit-page') {
            const availableWidth = containerRect.width - padding;
            const availableHeight = containerRect.height - padding;
            const baseWidth = documentSize.width;
            const baseHeight = documentSize.height;
            const scaleX = (availableWidth / baseWidth) * 100;
            const scaleY = (availableHeight / baseHeight) * 100;
            const scale = Math.min(scaleX, scaleY);
            setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.floor(scale))));
        }
    }, [zoomMode, documentSize, containerSize]);

    const handleZoomIn = () => {
        setZoomMode('custom');
        setZoom(prev => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
    };

    const handleZoomOut = () => {
        setZoomMode('custom');
        setZoom(prev => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
    };

    const handleResetZoom = useCallback(() => {
        setZoomMode('custom');
        setZoom(DEFAULT_ZOOM);
    }, []);

    const handleFitToWidth = useCallback(() => {
        setZoomMode('fit-width');
        calculateFitZoom('fit-width');
    }, [calculateFitZoom]);

    const handleFitToPage = useCallback(() => {
        setZoomMode('fit-page');
        calculateFitZoom('fit-page');
    }, [calculateFitZoom]);

    // Set initial fit-to-page on mount (must be after calculateFitZoom is defined)
    useEffect(() => {
        if (zoomMode === 'fit-page' && containerSize.width > 0 && documentSize.width > 0) {
            calculateFitZoom('fit-page');
        }
    }, [containerSize.width, documentSize.width, calculateFitZoom, zoomMode]);

    // Auto-fit on container resize (must be after calculateFitZoom is defined)
    useEffect(() => {
        if (zoomMode === 'fit-width' || zoomMode === 'fit-page') {
            calculateFitZoom(zoomMode);
        }
    }, [containerSize, zoomMode, calculateFitZoom]);

    // Expose methods via ref (must be after function definitions)
    useImperativeHandle(ref, () => ({
        getDocumentElement: () => {
            // Return the actual invoice element (by ID) - this is the element we want to capture
            const invoiceElement = document.getElementById('invoice-preview') as HTMLElement;
            if (invoiceElement) {
                return invoiceElement;
            }
            // Fallback to first child of contentRef
            return contentRef.current?.firstElementChild as HTMLElement || null;
        },
        resetZoom: handleResetZoom,
        fitToWidth: handleFitToWidth,
        fitToPage: handleFitToPage
    }), [handleResetZoom, handleFitToWidth, handleFitToPage]);

    const handleZoomSliderChange = (value: number) => {
        setZoomMode('custom');
        setZoom(value);
    };

    const handlePreviousPage = () => {
        if (currentPage > 1 && onPageChange) {
            onPageChange(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages && onPageChange) {
            onPageChange(currentPage + 1);
        }
    };

    // Pinch-to-zoom for mobile
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let touchStartDistance = 0;
        let initialZoom = DEFAULT_ZOOM;

        const getTouchDistance = (e: TouchEvent) => {
            if (e.touches.length !== 2) return 0;
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            return Math.hypot(
                touch2.clientX - touch1.clientX,
                touch2.clientY - touch1.clientY
            );
        };

        const handleTouchStart = (e: TouchEvent) => {
            if (e.touches.length === 2) {
                isPinchingRef.current = true;
                touchStartDistance = getTouchDistance(e);
                initialZoom = zoom;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (e.touches.length === 2 && isPinchingRef.current) {
                e.preventDefault();
                const currentDistance = getTouchDistance(e);
                if (touchStartDistance > 0) {
                    const scale = currentDistance / touchStartDistance;
                    const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, initialZoom * scale));
                    setZoomMode('custom');
                    setZoom(newZoom);
                }
            }
        };

        const handleTouchEnd = () => {
            isPinchingRef.current = false;
            touchStartDistance = 0;
        };

        container.addEventListener('touchstart', handleTouchStart, { passive: false });
        container.addEventListener('touchmove', handleTouchMove, { passive: false });
        container.addEventListener('touchend', handleTouchEnd);

        return () => {
            container.removeEventListener('touchstart', handleTouchStart);
            container.removeEventListener('touchmove', handleTouchMove);
            container.removeEventListener('touchend', handleTouchEnd);
        };
    }, [zoom]);

    const zoomScale = zoom / 100;
    const showNavigation = totalPages > 1;

    return (
        <div 
            ref={containerRef}
            className={`relative w-full h-full overflow-hidden bg-surface-100 dark:bg-surface-900 ${className} print:bg-transparent flex flex-col`}
        >
            {/* Desktop Controls - Top Bar */}
            <div className="hidden md:flex items-center justify-between gap-4 px-4 py-3 bg-white/95 dark:bg-surface-800/95 backdrop-blur-xl border-b border-surface-200 dark:border-surface-700 shadow-sm print:hidden z-30 flex-shrink-0">
                <div className="flex items-center gap-2">
                    {/* Zoom Controls Group */}
                    <div className="flex items-center gap-2">
                        {/* Zoom Out */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleZoomOut}
                            disabled={zoom <= MIN_ZOOM}
                            className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Zoom Out"
                        >
                            <ZoomOut size={18} />
                        </motion.button>

                        {/* Zoom Slider */}
                        <div className="flex items-center gap-2 px-2 min-w-[120px]">
                            <span className="text-xs font-medium text-text-light-secondary dark:text-text-dark-secondary min-w-[40px] text-right">
                                {zoom}%
                            </span>
                            <input
                                type="range"
                                min={MIN_ZOOM}
                                max={MAX_ZOOM}
                                value={zoom}
                                onChange={(e) => handleZoomSliderChange(Number(e.target.value))}
                                className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-600 rounded-full appearance-none cursor-pointer accent-primary-500"
                                style={{
                                    background: `linear-gradient(to right, rgb(33, 158, 255) 0%, rgb(33, 158, 255) ${((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%, rgb(228, 231, 238) ${((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%, rgb(228, 231, 238) 100%)`
                                }}
                            />
                        </div>

                        {/* Zoom In */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleZoomIn}
                            disabled={zoom >= MAX_ZOOM}
                            className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title="Zoom In"
                        >
                            <ZoomIn size={18} />
                        </motion.button>

                        {/* Divider */}
                        <div className="w-px h-6 bg-surface-200 dark:bg-surface-600 mx-1" />

                        {/* Fit to Width */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleFitToWidth}
                            className={`p-2 rounded-xl transition-colors ${
                                zoomMode === 'fit-width'
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary'
                            }`}
                            title="Fit to Width"
                        >
                            <Maximize2 size={18} className="rotate-90" />
                        </motion.button>

                        {/* Fit to Page */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleFitToPage}
                            className={`p-2 rounded-xl transition-colors ${
                                zoomMode === 'fit-page'
                                    ? 'bg-primary-500 text-white'
                                    : 'bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary'
                            }`}
                            title="Fit to Page"
                        >
                            <Maximize2 size={18} />
                        </motion.button>

                        {/* Reset Zoom */}
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleResetZoom}
                            className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors"
                            title="Reset Zoom"
                        >
                            <RotateCcw size={18} />
                        </motion.button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {/* Navigation Controls (if multi-page) */}
                    {showNavigation && (
                        <div className="flex items-center gap-2">
                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handlePreviousPage}
                                disabled={currentPage <= 1}
                                className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                title="Previous Page"
                            >
                                <ChevronLeft size={18} />
                            </motion.button>

                            <div className="px-3 py-1.5 text-xs font-semibold text-text-light-primary dark:text-text-dark-primary bg-surface-50 dark:bg-surface-700 rounded-lg">
                                {currentPage} / {totalPages}
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleNextPage}
                                disabled={currentPage >= totalPages}
                                className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                title="Next Page"
                            >
                                <ChevronRight size={18} />
                            </motion.button>
                        </div>
                    )}

                    {/* Action Buttons */}
                    {(onDownload || onPrint) && (
                        <div className="flex items-center gap-2">
                            {onDownload && (
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onDownload}
                                    className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors"
                                    title="Download"
                                >
                                    <Download size={18} />
                                </motion.button>
                            )}
                            {onPrint && (
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={onPrint}
                                    className="p-2 rounded-xl bg-surface-50 dark:bg-surface-700 hover:bg-surface-100 dark:hover:bg-surface-600 text-text-light-primary dark:text-text-dark-primary transition-colors"
                                    title="Print"
                                >
                                    <Printer size={18} />
                                </motion.button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Document Container with Transform */}
            <div 
                className="flex-1 w-full flex items-center justify-center overflow-hidden print:overflow-visible md:pb-0 pb-24"
                style={{ 
                    cursor: zoom > 100 ? 'grab' : 'default',
                }}
            >
                <div
                    ref={documentRef}
                    className="origin-center"
                    style={{
                        transform: `scale(${zoomScale})`,
                        transformOrigin: 'center center',
                        transition: 'transform 200ms cubic-bezier(0.4, 0, 0.2, 1)',
                        willChange: 'transform',
                    }}
                >
                    <div ref={contentRef}>
                        {children}
                    </div>
                </div>
            </div>

            {/* Mobile Controls - Bottom Bar */}
            <AnimatePresence>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="md:hidden fixed bottom-0 left-0 right-0 z-40 print:hidden safe-area-inset-bottom"
                    style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
                >
                    <div className="bg-white/95 dark:bg-surface-800/95 backdrop-blur-xl border-t border-surface-200 dark:border-surface-700 shadow-2xl">
                        {/* Zoom Slider - Mobile */}
                        <div className="px-4 py-3 flex items-center gap-3">
                            <ZoomOut 
                                size={20} 
                                className={`text-text-light-secondary dark:text-text-dark-secondary ${zoom <= MIN_ZOOM ? 'opacity-40' : ''}`}
                            />
                            <input
                                type="range"
                                min={MIN_ZOOM}
                                max={MAX_ZOOM}
                                value={zoom}
                                onChange={(e) => handleZoomSliderChange(Number(e.target.value))}
                                className="flex-1 h-2 bg-surface-200 dark:bg-surface-600 rounded-full appearance-none cursor-pointer accent-primary-500"
                                style={{
                                    background: `linear-gradient(to right, rgb(33, 158, 255) 0%, rgb(33, 158, 255) ${((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%, rgb(228, 231, 238) ${((zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM)) * 100}%, rgb(228, 231, 238) 100%)`
                                }}
                            />
                            <ZoomIn 
                                size={20} 
                                className={`text-text-light-secondary dark:text-text-dark-secondary ${zoom >= MAX_ZOOM ? 'opacity-40' : ''}`}
                            />
                            <span className="text-xs font-semibold text-text-light-primary dark:text-text-dark-primary min-w-[45px] text-right">
                                {zoom}%
                            </span>
                        </div>

                        {/* Control Buttons Row */}
                        <div className="px-4 pb-3 flex items-center justify-between gap-2">
                            {/* Left: Zoom Controls */}
                            <div className="flex items-center gap-2">
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleFitToWidth}
                                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                                        zoomMode === 'fit-width'
                                            ? 'bg-primary-500 text-white'
                                            : 'bg-surface-100 dark:bg-surface-700 text-text-light-primary dark:text-text-dark-primary'
                                    }`}
                                >
                                    Fit Width
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleFitToPage}
                                    className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                                        zoomMode === 'fit-page'
                                            ? 'bg-primary-500 text-white'
                                            : 'bg-surface-100 dark:bg-surface-700 text-text-light-primary dark:text-text-dark-primary'
                                    }`}
                                >
                                    Fit Page
                                </motion.button>
                                <motion.button
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleResetZoom}
                                    className="px-3 py-2 rounded-xl bg-surface-100 dark:bg-surface-700 text-text-light-primary dark:text-text-dark-primary text-xs font-medium"
                                >
                                    Reset
                                </motion.button>
                            </div>

                            {/* Right: Navigation & Actions */}
                            <div className="flex items-center gap-2">
                                {showNavigation && (
                                    <>
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={handlePreviousPage}
                                            disabled={currentPage <= 1}
                                            className="p-2 rounded-xl bg-surface-100 dark:bg-surface-700 text-text-light-primary dark:text-text-dark-primary disabled:opacity-40"
                                        >
                                            <ChevronLeft size={18} />
                                        </motion.button>
                                        <span className="text-xs font-semibold text-text-light-primary dark:text-text-dark-primary px-2">
                                            {currentPage}/{totalPages}
                                        </span>
                                        <motion.button
                                            whileTap={{ scale: 0.9 }}
                                            onClick={handleNextPage}
                                            disabled={currentPage >= totalPages}
                                            className="p-2 rounded-xl bg-surface-100 dark:bg-surface-700 text-text-light-primary dark:text-text-dark-primary disabled:opacity-40"
                                        >
                                            <ChevronRight size={18} />
                                        </motion.button>
                                    </>
                                )}
                                {onDownload && (
                                    <motion.button
                                        whileTap={{ scale: 0.9 }}
                                        onClick={onDownload}
                                        className="p-2 rounded-xl bg-primary-500 text-white"
                                    >
                                        <Download size={18} />
                                    </motion.button>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
});

DocumentViewer.displayName = 'DocumentViewer';


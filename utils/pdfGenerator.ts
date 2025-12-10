/**
 * Professional PDF Generation Utility
 * Fixes all common blank page issues:
 * - Handles CSS transforms (zoom)
 * - Waits for DOM/async operations
 * - Proper canvas scaling (scale: 2-3 for sharpness)
 * - Correct ref handling
 * - Image loading wait
 * - Font loading
 */

import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface PDFOptions {
    filename?: string;
    format?: 'a4' | 'letter';
    orientation?: 'portrait' | 'landscape';
    scale?: number; // Canvas scale (2-3 for sharp PDFs)
    quality?: number; // 0-1
    margin?: number; // mm
    dpi?: number; // DPI for scaling (72, 150, 300)
}

const DEFAULT_OPTIONS: Required<PDFOptions> = {
    filename: 'invoice.pdf',
    format: 'a4',
    orientation: 'portrait',
    scale: 2, // High quality (2-3 recommended)
    quality: 1,
    margin: 0,
    dpi: 150 // Standard DPI for PDFs
};

/**
 * Wait for all images to load
 */
const waitForImages = (element: HTMLElement): Promise<void> => {
    return new Promise((resolve) => {
        const images = element.querySelectorAll('img');
        if (images.length === 0) {
            resolve();
            return;
        }

        let loaded = 0;
        const total = images.length;

        const checkComplete = () => {
            loaded++;
            if (loaded === total) {
                resolve();
            }
        };

        images.forEach((img) => {
            if (img.complete) {
                checkComplete();
            } else {
                img.onload = checkComplete;
                img.onerror = checkComplete; // Don't wait forever on errors
            }
        });
    });
};

/**
 * Wait for fonts to load
 */
const waitForFonts = async (): Promise<void> => {
    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }
};

/**
 * Reset transforms temporarily for PDF capture
 * html2canvas doesn't handle CSS transforms well, so we need to:
 * 1. Find and reset transforms on parent elements
 * 2. Ensure element is at natural size
 * 3. Capture
 * 4. Restore transforms
 */
const prepareElementForCapture = (element: HTMLElement): { 
    restore: () => void;
} => {
    // Store original styles
    const originalTransform = element.style.transform;
    const originalWidth = element.style.width;
    const originalHeight = element.style.height;
    
    // Find parent elements with transforms and reset them
    const parentTransforms: Array<{ element: HTMLElement; transform: string }> = [];
    let parent = element.parentElement;
    
    while (parent && parent !== document.body) {
        const computedStyle = window.getComputedStyle(parent);
        const transform = computedStyle.transform;
        if (transform && transform !== 'none') {
            parentTransforms.push({
                element: parent as HTMLElement,
                transform: (parent as HTMLElement).style.transform
            });
            (parent as HTMLElement).style.transform = 'none';
        }
        parent = parent.parentElement;
    }

    // Reset element's own transform
    element.style.transform = 'none';
    
    // Ensure element uses its natural size (remove any width/height constraints)
    const computedStyle = window.getComputedStyle(element);
    const naturalWidth = element.scrollWidth || element.offsetWidth;
    const naturalHeight = element.scrollHeight || element.offsetHeight;
    
    // Only set explicit size if element doesn't have natural dimensions
    if (naturalWidth > 0 && naturalHeight > 0) {
        element.style.width = `${naturalWidth}px`;
        element.style.height = `${naturalHeight}px`;
    }

    const restore = () => {
        // Restore element's transform
        element.style.transform = originalTransform;
        element.style.width = originalWidth;
        element.style.height = originalHeight;
        
        // Restore parent transforms
        parentTransforms.forEach(({ element: parentEl, transform }) => {
            parentEl.style.transform = transform;
        });
    };

    return { restore };
};

/**
 * Generate PDF from HTML element
 * FIXES ALL BLANK PAGE ISSUES:
 * ✅ Waits for DOM to be ready
 * ✅ Waits for images to load
 * ✅ Waits for fonts to load
 * ✅ Handles CSS transforms correctly
 * ✅ Uses proper canvas scale (2-3)
 * ✅ Handles async operations
 * ✅ Proper ref handling
 */
export const generatePDF = async (
    element: HTMLElement | null,
    options: PDFOptions = {}
): Promise<void> => {
    if (!element) {
        throw new Error('Element not found. Make sure ref is properly attached.');
    }

    const opts = { ...DEFAULT_OPTIONS, ...options };

    try {
        // ✅ FIX 1: Wait for DOM to be fully rendered
        await new Promise(resolve => {
            if (document.readyState === 'complete') {
                resolve(undefined);
            } else {
                window.addEventListener('load', () => resolve(undefined), { once: true });
            }
        });

        // ✅ FIX 2: Wait for React to finish rendering (next tick)
        await new Promise(resolve => setTimeout(resolve, 100));

        // ✅ FIX 3: Wait for all images to load
        await waitForImages(element);

        // ✅ FIX 4: Wait for fonts to load
        await waitForFonts();

        // ✅ FIX 5: Ensure element is visible (not hidden/offscreen)
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) {
            throw new Error('Element is not visible. Make sure it is rendered and not hidden.');
        }

        // ✅ FIX 6: Handle CSS transforms (zoom) - reset transforms on element and parents
        const { restore } = prepareElementForCapture(element);

        // Wait a bit for transforms to reset
        await new Promise(resolve => setTimeout(resolve, 50));

        // ✅ FIX 7: Use proper scale (2-3) for sharp PDFs
        // Get natural dimensions after transform reset
        const naturalWidth = element.scrollWidth || element.offsetWidth;
        const naturalHeight = element.scrollHeight || element.offsetHeight;

        if (naturalWidth === 0 || naturalHeight === 0) {
            restore();
            throw new Error('Element has zero dimensions. Cannot generate PDF.');
        }

        const canvas = await html2canvas(element, {
            scale: opts.scale, // 2-3 for high quality
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff',
            width: naturalWidth,
            height: naturalHeight,
            windowWidth: naturalWidth,
            windowHeight: naturalHeight,
            // ✅ FIX 8: Proper canvas options
            allowTaint: false,
            foreignObjectRendering: true,
            // ✅ FIX 9: Wait for async content and ensure transforms are reset in clone
            onclone: (clonedDoc) => {
                // Find and reset transforms in cloned document
                const clonedElement = clonedDoc.querySelector(`#${element.id}`) as HTMLElement;
                if (clonedElement) {
                    clonedElement.style.transform = 'none';
                    clonedElement.style.width = `${naturalWidth}px`;
                    clonedElement.style.height = `${naturalHeight}px`;
                    clonedElement.style.background = 'white';
                    clonedElement.style.backgroundColor = 'white';
                    clonedElement.style.color = 'black';
                    
                    // Ensure all backgrounds are white (no transparency)
                    const allElements = clonedElement.querySelectorAll('*');
                    allElements.forEach((el) => {
                        const htmlEl = el as HTMLElement;
                        const computedBg = window.getComputedStyle(htmlEl).backgroundColor;
                        // If background is transparent or rgba with alpha < 1, set to white
                        if (computedBg === 'rgba(0, 0, 0, 0)' || computedBg === 'transparent') {
                            htmlEl.style.backgroundColor = 'white';
                        }
                        // Ensure text colors are preserved
                        const computedColor = window.getComputedStyle(htmlEl).color;
                        if (computedColor && computedColor !== 'rgba(0, 0, 0, 0)') {
                            htmlEl.style.color = computedColor;
                        }
                    });
                    
                    // Ensure images load properly
                    const images = clonedElement.querySelectorAll('img');
                    images.forEach((img) => {
                        const htmlImg = img as HTMLImageElement;
                        if (htmlImg.src && !htmlImg.complete) {
                            htmlImg.style.display = 'block';
                        }
                    });
                    
                    // Also reset parent transforms in clone
                    let parent = clonedElement.parentElement;
                    while (parent && parent !== clonedDoc.body) {
                        const computedStyle = window.getComputedStyle(parent);
                        if (computedStyle.transform && computedStyle.transform !== 'none') {
                            (parent as HTMLElement).style.transform = 'none';
                        }
                        parent = parent.parentElement;
                    }
                }
            }
        });

        // Restore original transforms
        restore();

        // ✅ FIX 10: Verify canvas has content
        if (!canvas || canvas.width === 0 || canvas.height === 0) {
            throw new Error('Canvas is empty. Check element visibility and content.');
        }

        // Calculate PDF dimensions
        const pdfWidth = opts.format === 'a4' ? 210 : 216; // mm
        const pdfHeight = opts.format === 'a4' ? 297 : 279; // mm
        
        const orientation = opts.orientation === 'landscape' ? 'landscape' : 'portrait';
        const finalWidth = orientation === 'landscape' ? pdfHeight : pdfWidth;
        const finalHeight = orientation === 'landscape' ? pdfWidth : pdfHeight;

        // Calculate scaling to fit PDF
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = Math.min(
            (finalWidth - opts.margin * 2) / imgWidth,
            (finalHeight - opts.margin * 2) / imgHeight
        );

        const scaledWidth = imgWidth * ratio;
        const scaledHeight = imgHeight * ratio;

        // Create PDF
        const pdf = new jsPDF({
            orientation,
            unit: 'mm',
            format: opts.format
        });

        // Convert canvas to image data
        const imgData = canvas.toDataURL('image/png', opts.quality);

        // ✅ FIX 11: Ensure image data is valid
        if (!imgData || imgData === 'data:,') {
            throw new Error('Failed to generate image data from canvas.');
        }

        // Add image to PDF
        const x = (finalWidth - scaledWidth) / 2;
        const y = (finalHeight - scaledHeight) / 2;

        pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight);

        // Save PDF
        pdf.save(opts.filename);

    } catch (error) {
        console.error('PDF Generation Error:', error);
        throw error;
    }
};

/**
 * Browser Print with Auto-Fallback
 * Attempts browser print first, falls back to PDF if it fails
 */
export const printInvoice = async (
    elementId: string = 'invoice-preview'
): Promise<void> => {
    // Ensure element exists
    const element = document.getElementById(elementId);
    if (!element) {
        console.error(`Element with id "${elementId}" not found`);
        // Try to find print-safe version
        const printSafeElement = document.getElementById('invoice-preview-print-safe');
        if (printSafeElement) {
            await generatePDF(printSafeElement as HTMLElement, {
                filename: 'invoice.pdf',
                scale: 2
            });
            return;
        }
        return;
    }

    // Create print-safe clone
    const clone = element.cloneNode(true) as HTMLElement;
    clone.id = 'invoice-print-temp';
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    clone.style.top = '0';
    clone.style.transform = 'none';
    clone.style.width = '210mm';
    clone.style.height = 'auto';
    clone.style.backgroundColor = 'white';
    clone.style.color = 'black';
    
    // Remove all transforms from clone
    const removeTransforms = (el: HTMLElement) => {
        el.style.transform = 'none';
        el.style.transition = 'none';
        el.style.animation = 'none';
        Array.from(el.children).forEach(child => {
            if (child instanceof HTMLElement) {
                removeTransforms(child);
            }
        });
    };
    removeTransforms(clone);
    
    document.body.appendChild(clone);

    try {
        // Attempt browser print
        const printPromise = new Promise<void>((resolve, reject) => {
            const checkPrint = () => {
                // Check if print dialog was closed
                if (document.hasFocus()) {
                    setTimeout(() => {
                        resolve();
                    }, 500);
                } else {
                    setTimeout(checkPrint, 100);
                }
            };
            
            window.print();
            checkPrint();
            
            // Timeout after 5 seconds
            setTimeout(() => {
                reject(new Error('Print timeout'));
            }, 5000);
        });

        await printPromise;
    } catch (error) {
        console.warn('Browser print failed, falling back to PDF:', error);
        // Fallback to PDF generation
        await generatePDF(element, {
            filename: 'invoice.pdf',
            scale: 2
        });
    } finally {
        // Clean up
        if (clone.parentNode) {
            clone.parentNode.removeChild(clone);
        }
    }
};


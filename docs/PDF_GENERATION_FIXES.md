# PDF Generation & Blank Page Fixes

## 🔍 Root Causes of Blank PDF Pages

### 1. **CSS Transform Issues (Zoom)**
**Problem:** When using CSS `transform: scale()`, html2canvas captures the transformed element incorrectly, resulting in blank or distorted PDFs.

**Fix:** Temporarily remove transforms before capture, calculate actual dimensions, then restore.

```typescript
// In pdfGenerator.ts - prepareElementForCapture()
const { restore } = prepareElementForCapture(element);
// Capture happens here
restore(); // Restore original transform
```

### 2. **DOM Not Fully Rendered**
**Problem:** Calling PDF generation before React finishes rendering causes empty canvas.

**Fix:** Wait for DOM ready state and add a small delay for React reconciliation.

```typescript
await new Promise(resolve => {
    if (document.readyState === 'complete') {
        resolve(undefined);
    } else {
        window.addEventListener('load', () => resolve(undefined), { once: true });
    }
});
await new Promise(resolve => setTimeout(resolve, 100)); // React reconciliation
```

### 3. **Images Not Loaded**
**Problem:** html2canvas captures before images finish loading, resulting in blank spaces.

**Fix:** Wait for all images to load before capturing.

```typescript
const waitForImages = (element: HTMLElement): Promise<void> => {
    // Check img.complete and wait for onload
};
```

### 4. **Fonts Not Loaded**
**Problem:** Text may not render correctly if fonts aren't loaded.

**Fix:** Use `document.fonts.ready` API.

```typescript
await document.fonts.ready;
```

### 5. **Hidden/Offscreen Elements**
**Problem:** html2canvas can't capture elements with `display: none` or `visibility: hidden`.

**Fix:** Verify element is visible before capture.

```typescript
const rect = element.getBoundingClientRect();
if (rect.width === 0 || rect.height === 0) {
    throw new Error('Element is not visible');
}
```

### 6. **Low Canvas Scale**
**Problem:** Using `scale: 1` produces blurry PDFs or fails on high-DPI displays.

**Fix:** Use `scale: 2` or `scale: 3` for sharp PDFs.

```typescript
const canvas = await html2canvas(element, {
    scale: 2, // High quality
});
```

### 7. **Missing useRef**
**Problem:** Accessing DOM elements without refs causes null reference errors.

**Fix:** Use `forwardRef` and `useImperativeHandle` to expose element.

```typescript
const viewerRef = useRef<DocumentViewerRef>(null);
const invoiceElement = viewerRef.current?.getDocumentElement();
```

### 8. **Async Operations Not Awaited**
**Problem:** Not awaiting async operations causes race conditions.

**Fix:** Properly await all async operations.

```typescript
await waitForImages(element);
await waitForFonts();
const canvas = await html2canvas(element, {...});
```

### 9. **Canvas toDataURL Before Ready**
**Problem:** Calling `toDataURL()` before canvas is fully rendered.

**Fix:** html2canvas returns a promise - await it.

```typescript
const canvas = await html2canvas(element, {...});
const imgData = canvas.toDataURL('image/png', 1.0);
```

### 10. **Wrong MIME Type**
**Problem:** Using wrong MIME type causes PDF corruption.

**Fix:** Use `'image/png'` for best quality.

```typescript
const imgData = canvas.toDataURL('image/png', 1.0);
```

### 11. **React StrictMode Double Render**
**Problem:** React StrictMode causes double renders, interfering with PDF generation.

**Fix:** Ensure PDF generation happens after final render (use proper refs and state checks).

## ✅ Complete Working Solution

### PDF Generation Utility (`utils/pdfGenerator.ts`)

The utility handles all fixes:

1. ✅ Waits for DOM ready
2. ✅ Waits for React reconciliation
3. ✅ Waits for images to load
4. ✅ Waits for fonts to load
5. ✅ Handles CSS transforms (zoom)
6. ✅ Uses proper canvas scale (2-3)
7. ✅ Verifies element visibility
8. ✅ Proper async/await handling
9. ✅ Validates canvas data
10. ✅ Correct MIME types

### Usage in InvoiceGenerator

```typescript
const handleDownloadPDF = async () => {
    const invoiceElement = viewerRef.current?.getDocumentElement();
    await generatePDF(invoiceElement, {
        filename: `Invoice-${formData.invoiceNo}.pdf`,
        scale: 2, // High quality
    });
};
```

## 🎯 Zoom System Integration

The DocumentViewer component:

- Uses CSS `transform: scale()` for smooth zooming
- Exposes invoice element via `forwardRef`
- Temporarily removes transforms during PDF generation
- Maintains sharp quality at all zoom levels

### Zoom Features

- **Zoom In/Out**: ±10% increments (50%-300%)
- **Fit to Width**: Auto-adjusts to container width
- **Fit to Page**: Fits entire document in viewport
- **Reset**: Returns to 100%
- **Slider**: Manual control (50%-300%)
- **Pinch-to-Zoom**: Mobile gesture support

## 📱 Mobile Responsiveness

- Bottom bar controls on mobile
- Touch-optimized buttons
- Pinch-to-zoom gestures
- Safe area insets for notched devices

## 🖨️ Browser Print Alternative

For users who prefer browser print:

```typescript
printInvoice('invoice-preview');
```

This opens a new window with proper print styles and triggers browser print dialog.

## 🎨 Print CSS Styles

Added to `index.css`:

- A4 page size
- Proper margins
- Hide non-invoice content
- Ensure colors print correctly
- Prevent page breaks in tables

## 🚀 Best Practices

1. **Always use refs** for DOM access
2. **Wait for async operations** before capture
3. **Use scale: 2-3** for sharp PDFs
4. **Handle transforms** before capture
5. **Validate element visibility** before proceeding
6. **Provide user feedback** during PDF generation
7. **Handle errors gracefully** with try/catch

## 📊 Performance Tips

- Scale 2 = Good quality, faster
- Scale 3 = Best quality, slower
- Use `useCORS: true` for external images
- Set `logging: false` in production

## 🔧 Troubleshooting

If PDF is still blank:

1. Check browser console for errors
2. Verify element is visible (`getBoundingClientRect()`)
3. Check images are loaded (`img.complete`)
4. Verify fonts are loaded (`document.fonts.ready`)
5. Ensure element has content (width/height > 0)
6. Check canvas data is valid (`canvas.toDataURL()`)


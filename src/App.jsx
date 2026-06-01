import React, { useState, useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";
import QRCode from "qrcode";
import { 
  Download, 
  Copy, 
  Check, 
  RefreshCw, 
  ShieldAlert,
  QrCode,
  Barcode,
  Sliders,
  Settings,
  Grid
} from "lucide-react";

// Code type configurations
const MODES = {
  BARCODE: "BARCODE",
  QRCODE: "QRCODE"
};

// Strict barcode symbology constraints configuration 
const BARCODE_RULES = {
  CODE128: { regex: /^[\x00-\x7F]+$/, name: "Code 128 (Standard)", hint: "Alphanumeric ASCII" },
  CODE39: { regex: /^[0-9A-Z\-.\s$/+%]+$/, name: "Code 39 (Industrial)", hint: "A-Z, 0-9, [-. $/+%" },
  EAN13: { regex: /^\d{12,13}$/, name: "EAN-13 (Retail)", hint: "12-13 Numerical Digits" },
  UPC: { regex: /^\d{11,12}$/, name: "UPC-A (North America)", hint: "11-12 Numerical Digits" }
};

export default function App() {
  // Master control switches
  const [mode, setMode] = useState(MODES.BARCODE);
  const [value, setValue] = useState("123456789012");
  const [inputValue, setInputValue] = useState("123456789012");
  
  // Barcode specific settings
  const [barcodeFormat, setBarcodeFormat] = useState("CODE128");
  const [barcodeWidth, setBarcodeWidth] = useState(2);
  const [barcodeHeight, setBarcodeHeight] = useState(80);

  // QR Code specific settings
  const [qrSize, setQrSize] = useState(200);
  const [qrDarkColor, setQrDarkColor] = useState("#000000");
  const [qrLightColor, setQrLightColor] = useState("#ffffff");
  
  // Shared structural UI states
  const [errorMessage, setErrorMessage] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const renderRef = useRef(null);

  // Unified validation master loop
  const validatePayload = (text, activeMode, format) => {
    if (!text.trim()) return "Data field payload cannot be empty.";
    
    if (activeMode === MODES.BARCODE) {
      const rule = BARCODE_RULES[format];
      if (!rule.regex.test(text)) {
        return `Format mismatch. Requirements: ${rule.hint}`;
      }
    }
    return "";
  };

  // Synchronize layout compilation engine triggers 
  useEffect(() => {
    const validationError = validatePayload(value, mode, barcodeFormat);
    setErrorMessage(validationError);

    if (!validationError && renderRef.current) {
      // Clear out previous remnants inside the wrapper container safely
      renderRef.current.innerHTML = "";

      if (mode === MODES.BARCODE) {
        // Construct SVG element dynamically for Barcode generation
        const svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        renderRef.current.appendChild(svgElement);
        try {
          JsBarcode(svgElement, value, {
            format: barcodeFormat,
            width: Number(barcodeWidth),
            height: Number(barcodeHeight),
            displayValue: true,
            fontSize: 14,
            font: "monospace",
            background: "#ffffff",
            lineColor: "#000000",
            margin: 15
          });
        } catch (err) {
          setErrorMessage("Barcode rendering engine collapsed.");
        }
      } else {
        // Construct HTML Canvas element dynamically for QR Code generation
        const canvasElement = document.createElement("canvas");
        renderRef.current.appendChild(canvasElement);
        QRCode.toCanvas(
          canvasElement,
          value,
          {
            width: Number(qrSize),
            margin: 2,
            color: {
              dark: qrDarkColor,
              light: qrLightColor,
            },
          },
          (err) => {
            if (err) setErrorMessage("QR Code generation interface failed.");
          }
        );
      }
    }
  }, [value, mode, barcodeFormat, barcodeWidth, barcodeHeight, qrSize, qrDarkColor, qrLightColor]);

  const handleModeSwitch = (targetMode) => {
    setMode(targetMode);
    // Standard default fallback datasets to prevent instant breaking errors
    const defaultVal = targetMode === MODES.BARCODE ? "123456789012" : "https://google.com";
    setInputValue(defaultVal);
    setValue(defaultVal);
  };

  const handleCommitPipeline = (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setValue(inputValue);
      setIsProcessing(false);
    }, 200);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Clipboard operational request rejected.");
    }
  };

  const executeDownload = () => {
    const visualElement = renderRef.current.firstElementChild;
    if (!visualElement || errorMessage) return;

    if (mode === MODES.QRCODE) {
      // Direct Canvas Extraction for QR Codes
      const pngUrl = visualElement.toDataURL("image/png");
      triggerAnchorDownload(pngUrl, `QR-${value}.png`);
    } else {
      // Vector Conversion Matrix for Barcode SVGs
      const xmlPayloadString = new XMLSerializer().serializeToString(visualElement);
      const nativeBlob = new Blob([xmlPayloadString], { type: "image/svg+xml;charset=utf-8" });
      const localWindowUrl = window.URL || window.webkitURL || window;
      const directObjectBlobUrl = localWindowUrl.createObjectURL(nativeBlob);

      const canvasImageElement = new Image();
      canvasImageElement.onload = () => {
        const technicalCanvas = document.createElement("canvas");
        technicalCanvas.width = canvasImageElement.width + 40;
        technicalCanvas.height = canvasImageElement.height + 40;
        const context2D = technicalCanvas.getContext("2d");
        
        if (context2D) {
          context2D.fillStyle = "#ffffff";
          context2D.fillRect(0, 0, technicalCanvas.width, technicalCanvas.height);
          context2D.drawImage(canvasImageElement, 20, 20);
          triggerAnchorDownload(technicalCanvas.toDataURL("image/png"), `BAR-${value}.png`);
        }
      };
      canvasImageElement.src = directObjectBlobUrl;
    }
  };

  const triggerAnchorDownload = (hrefPath, fileNameString) => {
    const proxyAnchor = document.createElement("a");
    proxyAnchor.href = hrefPath;
    proxyAnchor.download = fileNameString;
    document.body.appendChild(proxyAnchor);
    proxyAnchor.click();
    document.body.removeChild(proxyAnchor);
  };

  return (
    <div className="bg-light min-vh-screen py-5 text-dark" style={{ minHeight: "100vh" }}>
      <div className="container">
        
        {/* Module Title Deck */}
        <div className="row justify-content-center mb-4">
          <div className="col-lg-10 d-flex align-items-center justify-content-between pb-3 border-bottom border-2">
            <div className="d-flex align-items-center gap-2">
              <Grid className="text-dark" size={22} />
              <h1 className="h4 fw-bold text-uppercase tracking-wider m-0 text-dark">
                Universal Encoding &amp; Identification Subsystem
              </h1>
            </div>
            {/* Mode Indicator Pill */}
            <div className="btn-group btn-group-sm border shadow-sm rounded-3 overflow-hidden">
              <button 
                className={`btn font-monospace px-3 py-1.5 text-xs fw-bold ${mode === MODES.BARCODE ? "btn-dark" : "btn-white bg-white text-secondary"}`}
                onClick={() => handleModeSwitch(MODES.BARCODE)}
              >
                <Barcode size={13} className="me-1" /> BARCODE
              </button>
              <button 
                className={`btn font-monospace px-3 py-1.5 text-xs fw-bold ${mode === MODES.QRCODE ? "btn-dark" : "btn-white bg-white text-secondary"}`}
                onClick={() => handleModeSwitch(MODES.QRCODE)}
              >
                <QrCode size={13} className="me-1" /> QR CODE
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Split Master Windows Column Grid */}
        <div className="row justify-content-center g-4">
          
          {/* Settings Left Pane Panel */}
          <div className="col-lg-5">
            <div className="card shadow-sm border border-secondary-subtle rounded-3 h-100">
              
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2 text-secondary">
                <Settings size={16} />
                <span className="fw-bold text-uppercase tracking-wide small">
                  {mode === MODES.BARCODE ? "Barcode Specifications" : "QR Data parameters"}
                </span>
              </div>

              <div className="card-body p-4">
                <form onSubmit={handleCommitPipeline}>
                  
                  {/* Master Data String Field Value Group */}
                  <div className="mb-4">
                    <label className="form-label text-uppercase fw-bold text-muted tracking-wide small mb-1.5">
                      Target String Sequence Payload
                    </label>
                    <div className="input-group">
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        className={`form-control font-monospace text-sm rounded-start-3 shadow-none ${errorMessage ? "is-invalid border-danger" : "border-secondary-subtle"}`}
                        style={{ fontFamily: "monospace", fontSize: "14px" }}
                        placeholder="Awaiting targeted payload entry..."
                      />
                      {inputValue && (
                        <button
                          type="button"
                          onClick={copyToClipboard}
                          className="btn btn-outline-secondary border-secondary-subtle bg-light d-flex align-items-center px-3"
                          title="Copy Active Text String"
                        >
                          {isCopied ? <Check size={15} className="text-success" /> : <Copy size={15} />}
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="btn btn-dark fw-bold px-4 text-uppercase tracking-wide small d-flex align-items-center gap-1.5"
                      >
                        {isProcessing ? <RefreshCw size={14} className="animate-spin" /> : "Commit"}
                      </button>
                    </div>
                    {errorMessage && (
                      <div className="text-danger small mt-1.5 d-flex align-items-center gap-1 font-medium">
                        <ShieldAlert size={14} /> {errorMessage}
                      </div>
                    )}
                  </div>

                  {/* Contextual Secondary Parametric Card Grid Block */}
                  <div className="mb-3">
                    <label className="form-label text-uppercase fw-bold text-muted tracking-wide small mb-2">
                      Aesthetic Modifiers Configuration Box
                    </label>
                    <div className="p-3 bg-light border border-secondary-subtle rounded-3">
                      
                      {mode === MODES.BARCODE ? (
                        /* BARCODE PARAMETER LAYOUT OPTIONS BLOCK */
                        <>
                          <div className="mb-2.5">
                            <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Symbology Standard</label>
                            <select
                              value={barcodeFormat}
                              onChange={(e) => {
                                setBarcodeFormat(e.target.value);
                                setErrorMessage(validatePayload(inputValue, mode, e.target.value));
                              }}
                              className="form-select form-select-sm fw-medium border-secondary-subtle shadow-none"
                            >
                              <option value="CODE128">CODE 128 (Alphanumeric Logistics)</option>
                              <option value="CODE39">CODE 39 (Industrial Asset)</option>
                              <option value="EAN13">EAN 13 (International Retail)</option>
                              <option value="UPC">UPC A (North American Retail)</option>
                            </select>
                          </div>
                          <div className="row g-2">
                            <div className="col-6">
                              <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Density Width</label>
                              <select value={barcodeWidth} onChange={(e) => setBarcodeWidth(e.target.value)} className="form-select form-select-sm border-secondary-subtle shadow-none">
                                <option value="1">1 pt (Fine)</option>
                                <option value="2">2 pt (Standard)</option>
                                <option value="3">3 pt (Thick)</option>
                              </select>
                            </div>
                            <div className="col-6">
                              <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Vertical Height</label>
                              <select value={barcodeHeight} onChange={(e) => setBarcodeHeight(e.target.value)} className="form-select form-select-sm border-secondary-subtle shadow-none">
                                <option value="40">40 px</option>
                                <option value="60">60 px</option>
                                <option value="80">80 px (Normal)</option>
                                <option value="100">100 px</option>
                              </select>
                            </div>
                          </div>
                        </>
                      ) : (
                        /* QR CODE PARAMETER LAYOUT OPTIONS BLOCK */
                        <>
                          <div className="mb-2.5">
                            <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Dimension Scale</label>
                            <select value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} className="form-select form-select-sm border-secondary-subtle shadow-none">
                              <option value="150">150 x 150 px (Compact)</option>
                              <option value="200">200 x 200 px (Standard)</option>
                              <option value="250">250 x 250 px (High-Res)</option>
                            </select>
                          </div>
                          <div className="row g-2">
                            <div className="col-6">
                              <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Data Blocks Color</label>
                              <div className="d-flex align-items-center gap-2 border rounded p-1 bg-white">
                                <input type="color" value={qrDarkColor} onChange={(e) => setQrDarkColor(e.target.value)} className="form-control form-control-color border-0 p-0" style={{ width: "24px", height: "20px" }} />
                                <span className="small text-monospace font-bold text-uppercase" style={{ fontSize: "11px" }}>{qrDarkColor}</span>
                              </div>
                            </div>
                            <div className="col-6">
                              <label className="text-muted small fw-semibold mb-1" style={{ fontSize: "11px" }}>Canvas Panel Background</label>
                              <div className="d-flex align-items-center gap-2 border rounded p-1 bg-white">
                                <input type="color" value={qrLightColor} onChange={(e) => setQrLightColor(e.target.value)} className="form-control form-control-color border-0 p-0" style={{ width: "24px", height: "20px" }} />
                                <span className="small text-monospace font-bold text-uppercase" style={{ fontSize: "11px" }}>{qrLightColor}</span>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                    </div>
                  </div>

                </form>
              </div>

            </div>
          </div>

          {/* Right Rendering Canvas Stream Display Panel Frame */}
          <div className="col-lg-5">
            <div className="card shadow-sm border border-secondary-subtle rounded-3 h-100 bg-white">
              
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2 text-secondary">
                <Sliders size={16} />
                <span className="fw-bold text-uppercase tracking-wide small">Render Output Matrix Frame</span>
              </div>

              <div className="card-body p-4 d-flex flex-column justify-content-between">
                
                {/* Graphics Compilation Canvas Screen Box */}
                <div className="d-flex align-items-center justify-content-center border border-secondary-subtle rounded-3 p-4 bg-light/30 text-center mb-4 flex-grow-1" style={{ minHeight: "220px" }}>
                  {errorMessage ? (
                    <div className="p-3">
                      <p className="text-danger fw-bold m-0 small text-uppercase tracking-wider">Pipeline Interrupted</p>
                      <p className="text-muted small m-0 mt-1">{errorMessage}</p>
                    </div>
                  ) : (
                    <div className="bg-white p-3 border border-light shadow-sm rounded-2 d-inline-block">
                      {/* Mount point for dynamic inject layout code engines */}
                      <div ref={renderRef} className="d-flex align-items-center justify-content-center" />
                    </div>
                  )}
                </div>

                {/* Local Storage System Export Trigger Anchor Button */}
                <button
                  onClick={executeDownload}
                  disabled={!!errorMessage}
                  className="btn btn-dark w-100 py-2.5 fw-bold text-uppercase tracking-wider d-flex align-items-center justify-content-center gap-2"
                  style={{ fontSize: "12px" }}
                >
                  <Download size={14} />
                  Export Identifier Asset (PNG)
                </button>

              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
import React, { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';
import * as pdfjsLib from 'pdfjs-dist';
import { Camera, CheckCircle, AlertTriangle, XCircle, Search, Upload } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const ValidateTicket = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [scanResult, setScanResult] = useState(null); // null | { valid: bool, ticket: obj, reason: str, usedAt: date }
  const [manualToken, setManualToken] = useState('');
  const [cameraError, setCameraError] = useState(false);
  const [scanning, setScanning] = useState(true);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const scanImageData = (imageData) => {
    const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });
    if (code && code.data) {
      try {
        const data = JSON.parse(code.data);
        if (data.tokenId) {
          validateToken(data.tokenId);
        } else {
          alert('No valid TicketX QR found in file.');
          setScanning(true);
        }
      } catch (e) { 
        alert('No valid TicketX QR found in file.');
        setScanning(true);
      }
    } else {
      alert('Could not detect QR code in the file.');
      setScanning(true);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(false);
    
    if (file.type === 'application/pdf') {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport: viewport }).promise;
        
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        scanImageData(imageData);
      } catch (err) {
        console.error(err);
        alert('Failed to read PDF file.');
        setScanning(true);
      }
    } else if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const context = canvas.getContext('2d');
          context.drawImage(img, 0, 0, img.width, img.height);
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          scanImageData(imageData);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    } else {
      alert('Unsupported file type');
      setScanning(true);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    let stream = null;
    let animationFrameId;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', true);
          videoRef.current.play();
          requestAnimationFrame(tick);
        }
      } catch (err) {
        console.error("Camera access error", err);
        setCameraError(true);
        setScanning(false);
      }
    };

    const tick = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && scanning) {
        const canvasElement = canvasRef.current;
        const video = videoRef.current;

        if (!canvasElement) return;
        const canvas = canvasElement.getContext('2d');
        canvasElement.height = video.videoHeight;
        canvasElement.width = video.videoWidth;
        canvas.drawImage(video, 0, 0, canvasElement.width, canvasElement.height);

        const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });

        if (code && code.data) {
          try {
            const data = JSON.parse(code.data);
            if (data.tokenId) {
              setScanning(false);
              validateToken(data.tokenId);
            }
          } catch (e) { /* Ignore invalid JSON */ }
        }
      }
      if (scanning) {
        animationFrameId = requestAnimationFrame(tick);
      }
    };

    if (scanning && !cameraError) {
      startCamera();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, [scanning, cameraError]);

  const validateToken = async (tokenId) => {
    try {
      const res = await api.post('/tickets/validate', { tokenId });
      setScanResult(res.data);
    } catch (err) {
      console.error(err);
      setScanResult({ valid: false, reason: 'error' });
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualToken) {
      setScanning(false);
      validateToken(manualToken);
    }
  };

  const resetScanner = () => {
    setScanResult(null);
    setManualToken('');
    setScanning(true);
  };

  const simulateDemoScan = async () => {
    // In demo mode, fetch a random active ticket from memory or DB and validate it
    try {
      const myTicketsRes = await api.get('/tickets/my');
      if (myTicketsRes.data.tickets?.length > 0) {
        setScanning(false);
        validateToken(myTicketsRes.data.tickets[0].tokenId);
      } else {
        alert("No demo tickets found. Please create an account or use 'demo@ticketx.com' and buy a ticket first.");
      }
    } catch (e) {
      console.error(e);
      alert('Simulation failed');
    }
  };

  return (
    <div className="min-h-screen bg-page flex flex-col items-center pt-8 px-4">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Scan & Validate Ticket</h1>
        <p className="text-white/60 text-sm mt-2">Point camera at any TicketX QR code</p>
      </div>

      <div className="w-full max-w-sm relative flex flex-col items-center">
        {!scanResult && (
          <div className="relative w-[300px] h-[300px] rounded-2xl overflow-hidden border-2 border-purple shadow-[0_0_30px_rgba(139,92,246,0.3)] bg-black">
            {cameraError ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 p-4 text-center">
                <Camera size={48} className="mb-2" />
                <p>Camera access denied or unavailable. Please use manual entry.</p>
              </div>
            ) : (
              <>
                <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" />
                <canvas ref={canvasRef} className="hidden" />

                {/* Scanner Overlay Elements */}
                <div className="absolute inset-0 shadow-[inset_0_0_0_1000px_rgba(0,0,0,0.5)] z-10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-dashed border-white/50 z-20">
                  <motion.div
                    animate={{ y: [0, 192, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                    className="w-full h-1 bg-purple shadow-[0_0_10px_#8B5CF6]"
                  />
                </div>
              </>
            )}
          </div>
        )}

        <AnimatePresence>
          {scanResult && (
            <motion.div
              initial={{ y: 40, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              className={`w-full p-6 rounded-2xl shadow-2xl flex flex-col items-center text-center ${scanResult.valid ? 'bg-green-500/10 border border-green-500/30' :
                  scanResult.reason === 'already_used' ? 'bg-amber-500/10 border border-amber-500/30' :
                    'bg-red-500/10 border border-red-500/30'
                }`}
            >
              {scanResult.valid ? (
                <>
                  <CheckCircle size={64} className="text-green-500 mb-4" />
                  <h3 className="text-white text-xl font-bold mb-1">Ticket Verified ✓</h3>
                  <p className="text-white/80">{scanResult.event?.title}</p>
                  <p className="text-white/60 text-sm mt-1">Holder: {scanResult.user?.name}</p>
                </>
              ) : scanResult.reason === 'already_used' ? (
                <>
                  <AlertTriangle size={64} className="text-amber-500 mb-4" />
                  <h3 className="text-white text-xl font-bold mb-1">Already Scanned</h3>
                  <p className="text-white/80 text-sm">This ticket was scanned at {new Date(scanResult.usedAt).toLocaleString()}</p>
                </>
              ) : (
                <>
                  <XCircle size={64} className="text-red-500 mb-4" />
                  <h3 className="text-white text-xl font-bold mb-1">Invalid Ticket</h3>
                  <p className="text-white/80 text-sm">Ticket not found or invalid format</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="w-full mt-8">
          <p className="text-white/40 text-xs text-center mb-2 uppercase tracking-wider font-semibold">Or enter manually</p>
          <form onSubmit={handleManualSubmit} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Enter Token ID"
              value={manualToken}
              onChange={e => setManualToken(e.target.value)}
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-purple focus:outline-none"
            />
            <button type="submit" className="bg-white/10 px-4 rounded-xl text-white hover:bg-white/20 transition flex items-center justify-center">
              <Search size={20} />
            </button>
          </form>

          <input 
            type="file" 
            accept="image/*,.pdf" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-3 rounded-xl border border-white/20 text-white flex items-center justify-center gap-2 hover:bg-white/5 transition"
          >
            <Upload size={18} /> Upload QR Image or PDF
          </button>
        </div>

        {!scanResult && (
          <button
            onClick={simulateDemoScan}
            className="mt-6 w-full py-3 rounded-full bg-btn-gradient text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:scale-[1.02] transition-transform"
          >
            Simulate Demo Scan
          </button>
        )}

        {scanResult && (
          <button
            onClick={resetScanner}
            className="mt-6 px-8 py-3 rounded-full border border-purple text-purple font-medium hover:bg-purple/10 transition"
          >
            Scan Another
          </button>
        )}
      </div>
    </div>
  );
};

export default ValidateTicket;

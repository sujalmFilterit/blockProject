import React, { useState, useEffect, useRef } from 'react'
import { Scan, Package, AlertCircle, CheckCircle, Clock, MapPin, Camera, CameraOff, Shield, Wifi, WifiOff } from 'lucide-react'
import jsQR from 'jsqr'
import API_BASE_URL from '../config/api'

const QRScanner = () => {
  const [scannedData, setScannedData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [manualQRData, setManualQRData] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [cameraPermission, setCameraPermission] = useState('unknown')
  const [isHttps, setIsHttps] = useState(false)
  const [isLocalhost, setIsLocalhost] = useState(false)
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const detectionIntervalRef = useRef(null)

  // Check environment and camera support
  useEffect(() => {
    checkEnvironment()
    checkCameraSupport()
    
    // Cleanup function
    return () => {
      // Stop any running camera
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
      
      // Clear video check interval
      if (videoRef.current && videoRef.current._videoCheckInterval) {
        clearInterval(videoRef.current._videoCheckInterval)
        videoRef.current._videoCheckInterval = null
      }
      
      // Stop QR detection
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current)
        detectionIntervalRef.current = null
      }
    }
  }, [])

  const checkEnvironment = () => {
    const protocol = window.location.protocol
    const hostname = window.location.hostname
    
    setIsHttps(protocol === 'https:')
    setIsLocalhost(hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.') || hostname.startsWith('10.'))
  }

  const checkCameraSupport = async () => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Camera not supported on this device')
        setCameraPermission('denied')
        return
      }

      // Check if we're in a secure context
      if (!isHttps && !isLocalhost) {
        setError('Camera requires HTTPS or localhost. Please use HTTPS or localhost to access camera.')
        setCameraPermission('denied')
        return
      }

      // Try to get camera devices
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoDevices = devices.filter(device => device.kind === 'videoinput')
      
      if (videoDevices.length === 0) {
        setCameraPermission('denied')
        setError('No camera found on this device')
        return
      }

      setCameraPermission('prompt')
      console.log('Camera support confirmed, devices found:', videoDevices.length)
    } catch (error) {
      console.error('Camera support check failed:', error)
      setCameraPermission('denied')
      setError('Camera not available on this device')
    }
  }

  const startCameraScanner = async () => {
    try {
      console.log('Starting camera scanner...')
      setError(null)
      setIsScanning(true)
      setLoading(true)

      // Stop any existing stream first
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }

      // Check if getUserMedia is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera not supported on this device')
      }

      // First try with ideal constraints
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 }
        }
      }

      console.log('Requesting camera permission with constraints:', constraints)
      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      console.log('Camera permission granted and stream obtained successfully')

      if (videoRef.current) {
        // Store the stream reference
        streamRef.current = stream
        setCameraPermission('granted')
        
        // Set the stream to video element
        videoRef.current.srcObject = stream
        
        // Force video to be visible and playing
        videoRef.current.style.display = 'block'
        videoRef.current.style.width = '100%'
        videoRef.current.style.height = 'auto'
        videoRef.current.style.backgroundColor = '#000'
        
        // Ensure video plays and stays playing
        const ensureVideoPlaying = () => {
          if (videoRef.current && !videoRef.current.paused) {
            console.log('Video is already playing')
            return Promise.resolve()
          }
          
          return videoRef.current.play().then(() => {
            console.log('Video started playing successfully')
            // Start QR detection after video is confirmed playing
            setTimeout(() => {
              startQRDetection()
            }, 1000)
          }).catch(err => {
            console.error('Video play failed:', err)
            setError('Failed to start video playback')
            setIsScanning(false)
          })
        }

        // Handle video events with better stream management
        videoRef.current.onloadedmetadata = () => {
          console.log('Video metadata loaded, dimensions:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight)
          ensureVideoPlaying()
        }

        videoRef.current.oncanplay = () => {
          console.log('Video can play')
          ensureVideoPlaying()
        }

        videoRef.current.onplaying = () => {
          console.log('Video is now playing')
          // Start QR detection when video is actually playing
          setTimeout(() => {
            startQRDetection()
          }, 500)
        }

        videoRef.current.onpause = () => {
          console.log('Video paused - attempting to resume')
          if (streamRef.current && streamRef.current.active) {
            videoRef.current.play().catch(err => {
              console.error('Failed to resume video:', err)
            })
          }
        }

        videoRef.current.onended = () => {
          console.log('Video ended - attempting to restart')
          if (streamRef.current && streamRef.current.active) {
            videoRef.current.play().catch(err => {
              console.error('Failed to restart video:', err)
            })
          }
        }

        videoRef.current.onerror = (e) => {
          console.error('Video error:', e)
          setError('Video playback error')
          setIsScanning(false)
        }

        // Force play if metadata is already loaded
        if (videoRef.current.readyState >= 2) {
          ensureVideoPlaying()
        }

        // Add periodic check to ensure video stays playing
        const videoCheckInterval = setInterval(() => {
          if (videoRef.current && streamRef.current && streamRef.current.active) {
            if (videoRef.current.paused || videoRef.current.ended) {
              console.log('Video stopped - attempting to restart')
              videoRef.current.play().catch(err => {
                console.error('Failed to restart video:', err)
              })
            }
          } else {
            clearInterval(videoCheckInterval)
          }
        }, 2000)

        // Store interval reference for cleanup
        videoRef.current._videoCheckInterval = videoCheckInterval
        
        // Reset loading state
        setLoading(false)
        
      } else {
        throw new Error('Video element not ready')
      }
      
    } catch (error) {
      console.error('Camera error:', error)
      setIsScanning(false)
      setLoading(false)
      
      if (error.name === 'NotAllowedError') {
        setError('Camera permission denied. Please click "Allow" when prompted for camera access, then try again.')
        setCameraPermission('denied')
      } else if (error.name === 'NotFoundError') {
        setError('No camera found on this device.')
        setCameraPermission('denied')
      } else if (error.name === 'NotReadableError') {
        setError('Camera is already in use by another application. Please close other apps using the camera and try again.')
        setCameraPermission('denied')
      } else if (error.name === 'OverconstrainedError') {
        setError('Camera constraints not supported. Trying with basic settings...')
        // Try with basic constraints
        tryBasicCamera()
      } else {
        setError(`Camera error: ${error.message}`)
        setCameraPermission('denied')
      }
    }
  }

  const tryBasicCamera = async () => {
    try {
      console.log('Trying basic camera constraints...')
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      console.log('Basic camera stream obtained')
      
      if (videoRef.current) {
        // Store the stream reference
        streamRef.current = stream
        setCameraPermission('granted')
        setError(null)
        
        // Set the stream to video element
        videoRef.current.srcObject = stream
        
        // Force video to be visible
        videoRef.current.style.display = 'block'
        videoRef.current.style.width = '100%'
        videoRef.current.style.height = 'auto'
        videoRef.current.style.backgroundColor = '#000'
        
        const ensureVideoPlaying = () => {
          if (videoRef.current && !videoRef.current.paused) {
            console.log('Basic camera video is already playing')
            return Promise.resolve()
          }
          
          return videoRef.current.play().then(() => {
            console.log('Basic camera video started playing')
            setTimeout(() => startQRDetection(), 1000)
          }).catch(err => {
            console.error('Basic camera play failed:', err)
            setError('Failed to start video playback')
            setIsScanning(false)
          })
        }

        videoRef.current.onloadedmetadata = () => {
          console.log('Basic camera metadata loaded')
          ensureVideoPlaying()
        }

        videoRef.current.oncanplay = () => {
          console.log('Basic camera can play')
          ensureVideoPlaying()
        }

        videoRef.current.onplaying = () => {
          console.log('Basic camera video is now playing')
          setTimeout(() => startQRDetection(), 500)
        }

        videoRef.current.onpause = () => {
          console.log('Basic camera video paused - attempting to resume')
          if (streamRef.current && streamRef.current.active) {
            videoRef.current.play().catch(err => {
              console.error('Failed to resume basic camera video:', err)
            })
          }
        }

        videoRef.current.onended = () => {
          console.log('Basic camera video ended - attempting to restart')
          if (streamRef.current && streamRef.current.active) {
            videoRef.current.play().catch(err => {
              console.error('Failed to restart basic camera video:', err)
            })
          }
        }

        // Force play if ready
        if (videoRef.current.readyState >= 2) {
          ensureVideoPlaying()
        }

        // Add periodic check for basic camera too
        const videoCheckInterval = setInterval(() => {
          if (videoRef.current && streamRef.current && streamRef.current.active) {
            if (videoRef.current.paused || videoRef.current.ended) {
              console.log('Basic camera video stopped - attempting to restart')
              videoRef.current.play().catch(err => {
                console.error('Failed to restart basic camera video:', err)
              })
            }
          } else {
            clearInterval(videoCheckInterval)
          }
        }, 2000)

        // Store interval reference for cleanup
        videoRef.current._videoCheckInterval = videoCheckInterval
        
        console.log('Basic camera started successfully')
        setLoading(false)
      }
    } catch (basicError) {
      console.error('Basic camera also failed:', basicError)
      setError('Camera not available. Please use manual input instead.')
      setIsScanning(false)
      setLoading(false)
      setCameraPermission('denied')
    }
  }


  const startQRDetection = () => {
    if (!videoRef.current || !canvasRef.current) {
      console.log('Video or canvas not ready')
      return
    }

    console.log('Starting QR detection...')
    
    const detectQR = () => {
      if (!videoRef.current || !canvasRef.current) {
        return
      }

      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext('2d')

      // Wait for video to be ready
      if (video.readyState !== video.HAVE_ENOUGH_DATA) {
        console.log('Video not ready yet, waiting...')
        return
      }

      // Set canvas size to match video
      const videoWidth = video.videoWidth || 640
      const videoHeight = video.videoHeight || 480
      canvas.width = videoWidth
      canvas.height = videoHeight

      // Draw video frame to canvas for QR detection
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Get image data for QR detection
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(imageData.data, imageData.width, imageData.height)

      if (code) {
        console.log('QR Code detected:', code.data)
        handleScan(code.data)
        stopCameraScanner()
      }
    }

    // Start detection loop with faster interval for better responsiveness
    detectionIntervalRef.current = setInterval(detectQR, 500)
    console.log('QR detection started with 500ms interval')
  }

  const stopCameraScanner = () => {
    // Stop QR detection
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current)
      detectionIntervalRef.current = null
    }

    // Clean up video check interval
    if (videoRef.current && videoRef.current._videoCheckInterval) {
      clearInterval(videoRef.current._videoCheckInterval)
      videoRef.current._videoCheckInterval = null
    }

    // Stop video stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop()
        console.log('Stopped track:', track.kind)
      })
      streamRef.current = null
    }
    
    // Clear video element
    if (videoRef.current) {
      videoRef.current.srcObject = null
      videoRef.current.style.display = 'none'
    }
    
    setIsScanning(false)
    console.log('Camera scanner stopped')
  }

  const handleScan = async (qrData) => {
    setLoading(true)
    setError(null)
    
    try {
      console.log('Scanning QR data:', qrData)
      
      // Call QR scan API
      const response = await fetch(`${API_BASE_URL}/api/qr/scan`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ qrData })
      })
      
      const result = await response.json()
      console.log('QR scan result:', result)
      
      if (result.success) {
        const data = result.data.batch || result.data.event || result.data.certificate || result.data.raw
        console.log('Scanned data:', data)
        setScannedData(data)
        stopCameraScanner()
      } else {
        setError(result.message || 'Failed to scan QR code')
        console.error('QR scan failed:', result)
      }
    } catch (err) {
      setError(`Failed to scan QR code: ${err.message}`)
      console.error('QR scan error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusClasses = {
      'REGISTERED': 'status-badge status-registered',
      'IN_TRANSIT': 'status-badge status-in-transit',
      'AT_WHOLESALER': 'status-badge status-at-wholesaler',
      'AT_RETAILER': 'status-badge status-at-retailer',
      'SOLD_TO_CONSUMER': 'status-badge status-sold'
    }
    return statusClasses[status] || 'status-badge bg-gray-100 text-gray-800'
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'REGISTERED':
        return <CheckCircle className="h-4 w-4" />
      case 'IN_TRANSIT':
        return <Clock className="h-4 w-4" />
      case 'AT_WHOLESALER':
        return <Package className="h-4 w-4" />
      case 'AT_RETAILER':
        return <Package className="h-4 w-4" />
      case 'SOLD_TO_CONSUMER':
        return <CheckCircle className="h-4 w-4" />
      default:
        return <AlertCircle className="h-4 w-4" />
    }
  }

  return (
    <div className="space-y-8">
          {/* Header */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">QR Code Scanner</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Scan QR codes to view complete product information, quality data, and supply chain history.
            </p>
          </div>

          {/* Environment/status removed for cleaner UI */}

      {/* Scanner Section */}
      <div className="card">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Scan className="h-8 w-8 text-primary-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Scan QR Code</h2>
          <p className="text-gray-600 mb-6">
            Point your camera at a QR code to view product information
          </p>
          
          {!scannedData && (
            <div className="space-y-4">
              {/* Camera Scanner */}
              {isScanning ? (
                <div className="text-center">
                  <div className="relative inline-block max-w-md mx-auto">
                    {/* Video Display - Always visible */}
                    <video
                      ref={videoRef}
                      className="w-full max-w-md mx-auto rounded-lg border-2 border-green-300 shadow-lg"
                      style={{ 
                        maxHeight: '400px',
                        minHeight: '300px',
                        objectFit: 'cover',
                        backgroundColor: '#000'
                      }}
                      autoPlay
                      muted
                      playsInline
                      controls={false}
                    />
                    
                    {/* Hidden Canvas for QR Detection */}
                    <canvas
                      ref={canvasRef}
                      style={{ 
                        display: 'none',
                        position: 'absolute',
                        top: 0,
                        left: 0
                      }}
                    />
                    
                    {/* QR Detection Overlay */}
                    <div className="absolute inset-0 pointer-events-none">
                      {/* Top instruction */}
                      <div className="absolute top-2 left-2 right-2 bg-black bg-opacity-80 text-white p-2 rounded text-xs">
                        <div className="flex items-center justify-center">
                          <Camera className="h-3 w-3 mr-1" />
                          <span>Point camera at QR code</span>
                        </div>
                      </div>
                      
                      {/* Bottom status */}
                      <div className="absolute bottom-2 left-2 right-2 bg-green-600 bg-opacity-90 text-white p-2 rounded text-xs text-center">
                        <div className="flex items-center justify-center">
                          <div className="animate-pulse w-1 h-1 bg-white rounded-full mr-1"></div>
                          <span>Scanning...</span>
                        </div>
                      </div>
                      
                      {/* Scanning frame - larger and more visible */}
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-green-400 rounded-lg">
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-green-400"></div>
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-green-400"></div>
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-green-400"></div>
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-green-400"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Control buttons */}
                  <div className="mt-4 flex justify-center space-x-4">
                    <button
                      onClick={stopCameraScanner}
                      className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <CameraOff className="h-4 w-4 mr-2" />
                      Stop Camera
                    </button>
                  </div>
                  
                  {/* Minimal UI - no debug info */}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Camera Status removed for cleaner UI */}

                  <div className="space-y-3">
                    <button
                      onClick={() => startCameraScanner()}
                      disabled={loading}
                      className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                          Requesting Camera Permission...
                        </>
                      ) : (
                        <>
                          <Camera className="h-5 w-5 mr-2" />
                          Start Camera Scanner
                        </>
                      )}
                    </button>
                  </div>

                  {/* Instructions removed for cleaner UI */}
                  
                  {/* Manual input removed for cleaner UI */}
                  
                  {/* Sample data tester removed for cleaner UI */}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
          <div className="mt-3 text-sm text-red-600">
            <p><strong>Troubleshooting:</strong></p>
            <ul className="list-disc list-inside mt-1 space-y-1">
              <li>Make sure your device has a camera</li>
              <li>Allow camera permission when prompted</li>
              <li>Close other apps that might be using the camera</li>
              <li>Try refreshing the page</li>
              <li>Use manual input as fallback</li>
            </ul>
          </div>
        </div>
      )}

      {/* Scanned Data */}
      {scannedData && (
        <div className="space-y-6">
          {/* Batch Information */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Batch Information</h3>
              <span className={getStatusBadge(scannedData.status)}>
                {getStatusIcon(scannedData.status)}
                <span className="ml-1">{scannedData.status.replace('_', ' ')}</span>
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Batch ID</label>
                <p className="text-lg font-semibold text-gray-900">{scannedData.batchId}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Produce Type</label>
                <p className="text-lg font-semibold text-gray-900">{scannedData.produceType}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Quantity</label>
                <p className="text-lg font-semibold text-gray-900">{scannedData.quantity} kg</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Quality Grade</label>
                <p className="text-lg font-semibold text-gray-900">{scannedData.qualityGrade}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Farmer</label>
                <p className="text-lg font-semibold text-gray-900">{scannedData.farmer}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Harvest Date</label>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(scannedData.harvestDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Current Location */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Location</h3>
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-gray-500" />
              <span className="text-gray-900">{scannedData.location}</span>
            </div>
          </div>

          {/* Supply Chain Events */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Supply Chain History</h3>
            <div className="space-y-4">
              {scannedData.events.map((event, index) => (
                <div key={event.id} className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      {getStatusIcon(event.type)}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">
                        {event.type.replace('_', ' ')}
                      </h4>
                      <span className="text-sm text-gray-500">
                        {new Date(event.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{event.description}</p>
                    <div className="flex items-center space-x-1 mt-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-500">{event.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex space-x-4">
            <button
              onClick={() => setScannedData(null)}
              className="btn-outline"
            >
              Scan Another
            </button>
            <button className="btn-primary">
              View Full Details
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default QRScanner

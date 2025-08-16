"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Smartphone, QrCode, Loader2, AlertTriangle, Wifi, WifiOff, Activity, Settings } from "lucide-react"

interface WhatsAppConnectionProps {
  onConnect?: (instanceName: string, instanceId?: string) => void
}

export function WhatsAppConnection({ onConnect }: WhatsAppConnectionProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [qrCode, setQrCode] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [diagnosticResults, setDiagnosticResults] = useState<any>(null)
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false)
  const [isDiagnosticLoading, setIsDiagnosticLoading] = useState(false)
  const [instanceInfo, setInstanceInfo] = useState<{name: string, id: string} | null>(null)
  const [webhookInfo, setWebhookInfo] = useState<any>(null)
  const [timeLeft, setTimeLeft] = useState<number>(60)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [refreshCount, setRefreshCount] = useState<number>(0)
  const [timerId, setTimerId] = useState<NodeJS.Timeout | null>(null)
  const [previousInstance, setPreviousInstance] = useState<string | null>(null)

  const generateInstanceName = () => {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 8)
    return `whatsapp_${timestamp}_${random}`
  }

  const startTimer = () => {
    // Limpiar timer existente
    if (timerId) {
      clearInterval(timerId)
    }
    
    setTimeLeft(60)
    
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    
    setTimerId(id)
    // NO regeneramos automáticamente, solo contamos
  }

  const stopTimer = () => {
    if (timerId) {
      clearInterval(timerId)
      setTimerId(null)
    }
    setTimeLeft(60)
  }

  const deleteInstance = async (instanceName: string) => {
    if (!instanceName || isDemoMode) return
    
    try {
      console.log('Eliminando instancia anterior:', instanceName)
      
      const response = await fetch('/api/whatsapp/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instanceName
        })
      })

      const data = await response.json()
      console.log('Resultado de eliminación:', data)
    } catch (error) {
      console.error('Error al eliminar instancia:', error)
    }
  }

const refreshQRCode = async () => {
    if (isRefreshing) return
    
    setIsRefreshing(true)
    
    try {
      // Guardar la instancia actual para eliminarla después
      const currentInstance = instanceInfo?.name
      
      const instanceName = generateInstanceName()
      
      const response = await fetch('/api/whatsapp/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instanceName,
          qrcode: true
        })
      })

      const data = await response.json()

      if (!data.success) {
        if (data.error?.includes('Invalid integration')) {
          // En modo demo, solo generamos un nuevo QR demo
          setQrCode(generateDemoQRCode())
          setRefreshCount(prev => prev + 1)
          setInstanceInfo({
            name: instanceName,
            id: 'demo-id'
          })
          startTimer()
          return
        }
        throw new Error(data.error || 'Failed to refresh QR code')
      }

      if (data.qrcode) {
        // Eliminar la instancia anterior si existe
        if (currentInstance && currentInstance !== instanceName) {
          setPreviousInstance(currentInstance)
          setTimeout(() => {
            deleteInstance(currentInstance)
          }, 1000) // Esperar 1 segundo antes de eliminar
        }
        
        setQrCode(data.qrcode)
        setInstanceInfo({
          name: data.instanceName || instanceName,
          id: data.instanceId
        })
        setWebhookInfo(data.webhookConfig)
        setRefreshCount(prev => prev + 1)
        startTimer()
      } else {
        throw new Error('No QR code received')
      }
    } catch (err) {
      console.error('Error refreshing QR code:', err)
      // En caso de error, generar QR demo
      setQrCode(generateDemoQRCode())
      setRefreshCount(prev => prev + 1)
      setInstanceInfo({
        name: generateInstanceName(),
        id: 'demo-id'
      })
      startTimer()
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleDialogOpenChange = (open: boolean) => {
    setIsDialogOpen(open)
    if (!open) {
      stopTimer()
      setRefreshCount(0)
      // Eliminar la instancia actual al cerrar el diálogo
      if (instanceInfo?.name && !isDemoMode) {
        deleteInstance(instanceInfo.name)
      }
      setInstanceInfo(null)
      setWebhookInfo(null)
      setQrCode(null)
    } else {
      startTimer()
    }
  }

  const generateDemoQRCode = () => {
    // Generate a simple demo QR code pattern
    // In a real implementation, you would use a QR code library
    const demoQR = `data:image/svg+xml;base64,${btoa(`
      <svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
        <rect width="256" height="256" fill="white"/>
        <rect x="32" y="32" width="16" height="16" fill="black"/>
        <rect x="64" y="32" width="16" height="16" fill="black"/>
        <rect x="96" y="32" width="16" height="16" fill="black"/>
        <rect x="128" y="32" width="16" height="16" fill="black"/>
        <rect x="160" y="32" width="16" height="16" fill="black"/>
        <rect x="192" y="32" width="16" height="16" fill="black"/>
        <rect x="32" y="64" width="16" height="16" fill="black"/>
        <rect x="96" y="64" width="16" height="16" fill="black"/>
        <rect x="160" y="64" width="16" height="16" fill="black"/>
        <rect x="208" y="64" width="16" height="16" fill="black"/>
        <rect x="32" y="96" width="16" height="16" fill="black"/>
        <rect x="64" y="96" width="16" height="16" fill="black"/>
        <rect x="96" y="96" width="16" height="16" fill="black"/>
        <rect x="128" y="96" width="16" height="16" fill="black"/>
        <rect x="160" y="96" width="16" height="16" fill="black"/>
        <rect x="192" y="96" width="16" height="16" fill="black"/>
        <rect x="208" y="96" width="16" height="16" fill="black"/>
        <rect x="64" y="128" width="16" height="16" fill="black"/>
        <rect x="128" y="128" width="16" height="16" fill="black"/>
        <rect x="192" y="128" width="16" height="16" fill="black"/>
        <rect x="32" y="160" width="16" height="16" fill="black"/>
        <rect x="96" y="160" width="16" height="16" fill="black"/>
        <rect x="160" y="160" width="16" height="16" fill="black"/>
        <rect x="208" y="160" width="16" height="16" fill="black"/>
        <rect x="32" y="192" width="16" height="16" fill="black"/>
        <rect x="64" y="192" width="16" height="16" fill="black"/>
        <rect x="96" y="192" width="16" height="16" fill="black"/>
        <rect x="128" y="192" width="16" height="16" fill="black"/>
        <rect x="160" y="192" width="16" height="16" fill="black"/>
        <rect x="192" y="192" width="16" height="16" fill="black"/>
        <rect x="32" y="208" width="16" height="16" fill="black"/>
        <rect x="128" y="208" width="16" height="16" fill="black"/>
        <rect x="208" y="208" width="16" height="16" fill="black"/>
        <text x="128" y="130" text-anchor="middle" font-family="Arial" font-size="12" fill="black">DEMO</text>
      </svg>
    `)}`
    return demoQR
  }

  const runDiagnostic = async () => {
    setIsDiagnosticLoading(true)
    try {
      const response = await fetch('/api/whatsapp/diagnostic', {
        method: 'GET',
      })
      const data = await response.json()
      setDiagnosticResults(data)
      setIsDiagnosticOpen(true)
    } catch (error) {
      console.error('Error running diagnostic:', error)
      setDiagnosticResults({
        success: false,
        error: error instanceof Error ? error.message : 'Error desconocido'
      })
      setIsDiagnosticOpen(true)
    } finally {
      setIsDiagnosticLoading(false)
    }
  }

  const handleConnect = async () => {
    setIsLoading(true)
    setError(null)
    setQrCode(null)
    setIsDemoMode(false)
    
    try {
      const instanceName = generateInstanceName()
      
      const response = await fetch('/api/whatsapp/connect', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instanceName,
          qrcode: true
        })
      })

      const data = await response.json()

      if (!data.success) {
        // If the error is about invalid integration, show demo mode
        if (data.error?.includes('Invalid integration')) {
          setIsDemoMode(true)
          setQrCode(generateDemoQRCode())
          setIsDialogOpen(true)
          onConnect?.(instanceName)
          // Iniciar temporizador en modo demo también
          setTimeout(() => {
            startTimer()
          }, 100)
          return
        }
        throw new Error(data.error || 'Failed to connect to WhatsApp')
      }

      if (data.qrcode) {
        setQrCode(data.qrcode)
        setInstanceInfo({
          name: data.instanceName || instanceName,
          id: data.instanceId
        })
        setWebhookInfo(data.webhookConfig)
        setIsDialogOpen(true)
        onConnect?.(data.instanceName || instanceName, data.instanceId)
        // Iniciar el temporizador cuando se muestra el QR
        setTimeout(() => {
          startTimer()
        }, 100)
      } else {
        throw new Error('No QR code received')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      // Also enable demo mode on any error
      setIsDemoMode(true)
      setQrCode(generateDemoQRCode())
      // Iniciar temporizador incluso en caso de error
      setTimeout(() => {
        startTimer()
      }, 100)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Smartphone className="h-6 w-6" />
          Conectar WhatsApp
        </CardTitle>
        <CardDescription>
          Escanea el código QR para conectar tu cuenta de WhatsApp
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={handleConnect} 
          disabled={isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Conectando...
            </>
          ) : (
            <>
              <QrCode className="mr-2 h-4 w-4" />
              Conectar WhatsApp
            </>
          )}
        </Button>

        <Button 
          onClick={runDiagnostic} 
          disabled={isDiagnosticLoading}
          variant="outline"
          className="w-full"
          size="sm"
        >
          {isDiagnosticLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Diagnosticando...
            </>
          ) : (
            <>
              <Activity className="mr-2 h-4 w-4" />
              Diagnosticar API
            </>
          )}
        </Button>

        {error && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}

        <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {isDemoMode ? (
                  <>
                    <WifiOff className="h-5 w-5 text-yellow-500" />
                    Modo Demostración
                  </>
                ) : (
                  <>
                    <Wifi className="h-5 w-5 text-green-500" />
                    Escanea el código QR
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {isDemoMode ? (
                  "Este es un modo de demostración. En producción, aquí aparecería el código QR real de WhatsApp."
                ) : (
                  "Abre WhatsApp en tu teléfono y ve a Ajustes → WhatsApp Web → Escanear código QR. Los eventos se enviarán directamente a n8n para procesamiento de imágenes."
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col items-center space-y-4">
              {/* Contador de tiempo y controles */}
              <div className="w-full flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${timeLeft > 30 ? 'bg-green-500' : timeLeft > 10 ? 'bg-yellow-500' : 'bg-red-500 animate-pulse'}`} />
                  <span className="text-sm font-medium">
                    {timeLeft > 0 ? `Expira en: ${timeLeft}s` : '¡Expirado!'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Refrescos: {refreshCount}
                  </span>
                  <Button
                    onClick={refreshQRCode}
                    disabled={isRefreshing}
                    variant={timeLeft === 0 ? "default" : "outline"}
                    size="sm"
                    className="h-8 px-3"
                  >
                    {isRefreshing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-1" />
                        Generando...
                      </>
                    ) : timeLeft === 0 ? (
                      <>
                        <QrCode className="h-4 w-4 mr-1" />
                        Nuevo QR
                      </>
                    ) : (
                      <>
                        <QrCode className="h-4 w-4 mr-1" />
                        Refrescar
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {instanceInfo && (
                <div className="w-full space-y-2 p-3 bg-muted rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Instancia:</span>
                    <Badge variant="outline">{instanceInfo.name}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">ID:</span>
                    <Badge variant="secondary" className="text-xs">
                      {instanceInfo.id || 'N/A'}
                    </Badge>
                  </div>
                  {previousInstance && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Anterior:</span>
                      <Badge variant="destructive" className="text-xs">
                        {previousInstance}
                      </Badge>
                    </div>
                  )}
                </div>
              )}

              {webhookInfo && (
                <div className="w-full space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Wifi className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-800">Configuración Webhook</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Estado:</span>
                    <Badge variant={webhookInfo.configured ? "default" : "destructive"} className="text-xs">
                      {webhookInfo.configured ? "✅ Configurado" : "❌ Error"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Destino:</span>
                    <Badge variant="outline" className="text-xs">
                      {webhookInfo.directToN8n ? "Directo a n8n" : "Servidor Intermediario"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Base64:</span>
                    <Badge variant={webhookInfo.result?.webhookBase64 ? "default" : "secondary"} className="text-xs">
                      {webhookInfo.result?.webhookBase64 ? "✅ Activado" : "❌ Desactivado"}
                    </Badge>
                  </div>
                  {webhookInfo.base64Note && (
                    <div className="mt-2 p-2 bg-yellow-50 rounded border border-yellow-200">
                      <p className="text-xs text-yellow-800">
                        {webhookInfo.base64Note}
                      </p>
                    </div>
                  )}
                  <div className="text-xs text-muted-foreground mt-2">
                    <p className="font-medium mb-1">Eventos monitoreados:</p>
                    <div className="flex flex-wrap gap-1">
                      {webhookInfo.events?.map((event: string, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {event}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  {webhookInfo.result?.error && (
                    <div className="mt-2 p-2 bg-red-50 rounded border border-red-200">
                      <p className="text-xs text-red-600 font-medium">Error:</p>
                      <p className="text-xs text-red-500">{webhookInfo.result.error}</p>
                    </div>
                  )}
                </div>
              )}
              
              {qrCode ? (
                <div className="relative">
                  <div className="p-4 bg-white rounded-lg border-2 border-dashed border-gray-300">
                    <img 
                      src={qrCode} 
                      alt={isDemoMode ? "Demo QR Code" : "WhatsApp QR Code"} 
                      className="w-64 h-64"
                    />
                  </div>
                  
                  {/* Indicador de expiración */}
                  {timeLeft === 0 && (
                    <div className="absolute inset-0 bg-black/70 rounded-lg flex items-center justify-center">
                      <div className="text-white text-center p-4">
                        <QrCode className="h-12 w-12 mx-auto mb-3" />
                        <p className="text-lg font-semibold mb-2">¡Código QR Expirado!</p>
                        <p className="text-sm">Click en "Nuevo QR" para generar uno nuevo</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Skeleton className="w-64 h-64" />
              )}
              
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {isDemoMode ? (
                    "Este es un código QR de demostración para mostrar la funcionalidad"
                  ) : timeLeft === 0 ? (
                    "El código QR ha expirado. Genera uno nuevo manualmente."
                  ) : (
                    `Este código QR expirará en ${timeLeft} segundos`
                  )}
                </p>
                
                {timeLeft > 0 && timeLeft <= 10 && !isDemoMode && (
                  <div className="flex items-center justify-center gap-2 text-yellow-600 bg-yellow-50 p-2 rounded-md">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      ¡El código QR está por expirar!
                    </span>
                  </div>
                )}
                
                {timeLeft === 0 && !isDemoMode && (
                  <div className="flex items-center justify-center gap-2 text-red-600 bg-red-50 p-2 rounded-md">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="text-sm font-medium">
                      El código QR ha expirado. Genera uno nuevo para continuar.
                    </span>
                  </div>
                )}
              </div>
              
              {isDemoMode && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    La API de Evolution no está disponible. Esta es una demostración de la interfaz de usuario con regeneración manual de QR.
                  </AlertDescription>
                </Alert>
              )}
              
              {!isDemoMode && (
                <div className="text-xs text-muted-foreground space-y-1 p-3 bg-gray-50 rounded-md">
                  <p className="font-medium mb-2">Instrucciones:</p>
                  <p>📱 Abre WhatsApp en tu teléfono</p>
                  <p>⚙️ Ve a Ajustes → WhatsApp Web</p>
                  <p>📷 Escanea este código QR</p>
                  <p>⏰ El código expira en 60 segundos</p>
                  <p>🔄 Click en "Refrescar" para generar un nuevo QR</p>
                  <p className="font-medium mt-2 mb-1">Flujo de trabajo:</p>
                  <p>🔗 Evolution API → n8n (directo)</p>
                  <p>🖼️ Procesamiento automático de imágenes</p>
                  <p>📦 Archivos en formato Base64</p>
                  <p>⚡ Sin intermediarios - conexión directa</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Diagnóstico Dialog */}
        <Dialog open={isDiagnosticOpen} onOpenChange={setIsDiagnosticOpen}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Diagnóstico de API de Evolution
              </DialogTitle>
              <DialogDescription>
                Resultados del diagnóstico de conectividad con la API de Evolution
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {diagnosticResults ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Estado General:</span>
                    <Badge variant={diagnosticResults.success ? "default" : "destructive"}>
                      {diagnosticResults.success ? "✅ Exitoso" : "❌ Fallido"}
                    </Badge>
                  </div>
                  
                  {diagnosticResults.details && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Conectividad Básica:</span>
                        <Badge variant={diagnosticResults.details.basicConnectivity ? "default" : "destructive"}>
                          {diagnosticResults.details.basicConnectivity ? "✅ OK" : "❌ Error"}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span>Estado API:</span>
                        <Badge variant={diagnosticResults.details.apiResponseStatus === 200 ? "default" : "destructive"}>
                          {diagnosticResults.details.apiResponseStatus}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <span className="font-medium">Respuesta API:</span>
                        <div className="p-3 bg-muted rounded-md text-sm font-mono overflow-x-auto">
                          {diagnosticResults.details.apiResponseText}
                        </div>
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        Timestamp: {diagnosticResults.details.timestamp}
                      </div>
                    </div>
                  )}
                  
                  {diagnosticResults.error && (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        Error: {diagnosticResults.error}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                  <p>Ejecutando diagnóstico...</p>
                </div>
              )}
              
              <div className="text-sm text-muted-foreground">
                <p className="font-medium mb-2">¿Qué significa esto?</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Si la conectividad básica falla: El servidor de Evolution no está disponible</li>
                  <li>Si el estado API es 400: La API key es inválida o no tiene permisos</li>
                  <li>Si el estado API es 404: El endpoint no existe</li>
                  <li>Si el estado API es 500: Error interno del servidor</li>
                </ul>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
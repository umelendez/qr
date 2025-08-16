import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const headers = Object.fromEntries(request.headers.entries());
    
    console.log('=== WEBHOOK RECIBIDO DE EVOLUTION API (SOLO LOGGING) ===');
    console.log('Headers:', JSON.stringify(headers, null, 2));
    console.log('Body:', JSON.stringify(body, null, 2));
    
    // Identificar el tipo de evento
    const event = headers['x-event'] || body.event || 'unknown';
    const instanceName = body.instanceName || body.key?.remoteJid?.split('@')[0] || 'unknown';
    
    console.log('Evento recibido:', event);
    console.log('Instancia:', instanceName);
    
    // Nota: Este webhook ya no reenvía a n8n. 
    // Evolution API ahora envía los eventos directamente a n8n.
    console.log('INFO: Este webhook solo recibe eventos para logging. Los eventos se envían directamente a n8n desde Evolution API.');
    
    // Responder a Evolution API
    return NextResponse.json({
      success: true,
      message: 'Webhook recibido (logging only)',
      event: event,
      instanceName: instanceName,
      note: 'Los eventos se envían directamente a n8n desde Evolution API'
    });
    
  } catch (error) {
    console.error('Error al procesar webhook de Evolution API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to process webhook'
      },
      { status: 500 }
    );
  }
}

// También soportamos GET para verificación de webhooks
export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Webhook endpoint está activo',
    timestamp: new Date().toISOString()
  });
}
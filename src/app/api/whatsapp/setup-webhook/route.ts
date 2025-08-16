import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instanceName, webhookUrl } = body;
    
    if (!instanceName) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Se requiere instanceName' 
        },
        { status: 400 }
      );
    }

    // Si no se proporciona webhookUrl, usar el de n8n por defecto
    const finalWebhookUrl = webhookUrl || 'https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716';
    
    console.log('Configurando webhook para instancia:', instanceName);
    console.log('URL del webhook:', finalWebhookUrl);

    // Eventos que queremos monitorear para recibir imágenes y mensajes
    const events = [
      'MESSAGES_UPSERT',    // Para nuevos mensajes (incluyendo imágenes)
      'MESSAGES_SET',       // Para mensajes establecidos
      'CONNECTION_UPDATE',  // Para saber cuando la conexión cambia
      'APPLICATION_STARTUP'  // Para saber cuando la aplicación inicia
    ];

    // Configurar el webhook en Evolution API
    const webhookResponse = await fetch(`https://evolutionapiapp.smartdigital.app/webhook/set/${instanceName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
      },
      body: JSON.stringify({
        webhook: {
          url: finalWebhookUrl,
          enabled: true
        },
        events: events,
        is_enabled: true
      })
    });

    console.log('Respuesta de configuración de webhook - Status:', webhookResponse.status);
    
    if (!webhookResponse.ok) {
      const errorText = await webhookResponse.text();
      console.log('Error en configuración de webhook:', errorText);
      throw new Error(`HTTP error! status: ${webhookResponse.status}, response: ${errorText}`);
    }

    const webhookData = await webhookResponse.json();
    console.log('Webhook configurado exitosamente:', JSON.stringify(webhookData, null, 2));

    return NextResponse.json({
      success: true,
      message: 'Webhook configurado exitosamente',
      instanceName: instanceName,
      webhookUrl: finalWebhookUrl,
      events: events,
      directToN8n: finalWebhookUrl === 'https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716',
      response: webhookData
    });

  } catch (error) {
    console.error('Error al configurar webhook:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to setup webhook',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
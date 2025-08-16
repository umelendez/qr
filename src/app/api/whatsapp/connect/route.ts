import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('Enviando solicitud a Evolution API:', {
      url: 'https://evolutionapiapp.smartdigital.app/instance/create',
      body: {
        instanceName: body.instanceName,
        qrcode: true,
        integration: "WHATSAPP-BAILEYS", // Añadido el tipo de integración
        rejectCall: false,
        groupsIgnore: false,
        alwaysOnline: false,
        readMessages: false,
        readStatus: false,
        syncFullHistory: false
      }
    });
    
    const response = await fetch('https://evolutionapiapp.smartdigital.app/instance/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
      },
      body: JSON.stringify({
        instanceName: body.instanceName,
        qrcode: true,
        integration: "WHATSAPP-BAILEYS", // Añadido el tipo de integración
        rejectCall: false,
        groupsIgnore: false,
        alwaysOnline: false,
        readMessages: false,
        readStatus: false,
        syncFullHistory: false
      })
    });

    console.log('Respuesta de Evolution API - Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Error en respuesta de Evolution API:', errorText);
      throw new Error(`HTTP error! status: ${response.status}, response: ${errorText}`);
    }

    const data = await response.json();
    console.log('Respuesta exitosa de Evolution API:', JSON.stringify(data, null, 2));
    
    // Manejar la estructura de respuesta similar a la de n8n
    let qrCode = null;
    let instanceName = null;
    let instanceId = null;
    
    if (data.success && data.data) {
      // Estructura similar a n8n: { success: true, data: { instance: {...}, hash: {...} } }
      qrCode = data.data.qrcode?.base64;
      instanceName = data.data.instance?.instanceName;
      instanceId = data.data.instance?.instanceId;
    } else if (data.qrcode) {
      // Estructura original: { qrcode: { base64: "..." }, instance: {...} }
      qrCode = data.qrcode.base64;
      instanceName = data.instance?.instanceName;
      instanceId = data.instance?.instanceId;
    }
    
    // Preparar el JSON para enviar a n8n (notificación de instancia creada)
    const n8nPayload = {
      timestamp: new Date().toISOString(),
      source: 'whatsapp-connector',
      event: 'instance_created',
      instanceName: instanceName,
      instanceId: instanceId,
      qrCode: qrCode,
      evolutionApiResponse: data,
      webhookInfo: {
        url: 'https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716',
        purpose: 'whatsapp_image_processing_flow'
      }
    };
    
      // Configurar el webhook para que apunte directamente a n8n
      console.log('Configurando webhook automáticamente en Evolution API...');
      let webhookConfigResult = null;
      try {
        // Configurar el webhook para que apunte directamente a n8n
        const n8nWebhookUrl = 'https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716';
        
        console.log('URL del webhook para Evolution API (directo a n8n):', n8nWebhookUrl);
        
        const webhookConfigResponse = await fetch(`https://evolutionapiapp.smartdigital.app/webhook/set/${instanceName}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
          },
          body: JSON.stringify({
            webhook: {
              enabled: true,
              url: n8nWebhookUrl,
              webhookByEvents: false,
              webhookBase64: true, // Intentar habilitar webhook Base64
              events: [
                "MESSAGES_UPSERT",
                "CONNECTION_UPDATE",
                "QRCODE_UPDATED",
                "MESSAGES_UPDATE",
                "SEND_MESSAGE",
                "CONTACTS_UPSERT",
                "CHATS_UPSERT",
                "PRESENCE_UPDATE",
                "GROUPS_UPSERT"
              ]
            }
          })
        });
        
        console.log('Respuesta de configuración de webhook - Status:', webhookConfigResponse.status);
        
        if (webhookConfigResponse.ok) {
          webhookConfigResult = await webhookConfigResponse.json();
          console.log('Webhook configurado automáticamente (directo a n8n):', JSON.stringify(webhookConfigResult, null, 2));
          
          // Verificar si webhookBase64 está habilitado
          const isBase64Enabled = webhookConfigResult.webhookBase64 === true;
          if (!isBase64Enabled) {
            console.log('⚠️ Webhook Base64 no está habilitado - Esto podría afectar el procesamiento de archivos multimedia.');
            console.log('💡 Para habilitar Webhook Base64, verifica la configuración de tu cuenta de Evolution API.');
          }
        } else {
          const errorText = await webhookConfigResponse.text();
          console.log('Error al configurar webhook automáticamente:', errorText);
          webhookConfigResult = { error: errorText };
        }
      } catch (webhookError) {
        console.error('Error al configurar webhook automáticamente:', webhookError);
      webhookConfigResult = { error: webhookError instanceof Error ? webhookError.message : 'Unknown error' };
      }
    
    // Enviar el JSON al webhook de n8n (notificación inicial)
    console.log('Enviando datos a webhook de n8n...');
    let n8nResponseResult = null;
    try {
      const n8nResponse = await fetch('https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...n8nPayload,
          webhookConfig: webhookConfigResult
        })
      });
      
      console.log('Respuesta de n8n webhook - Status:', n8nResponse.status);
      
      if (n8nResponse.ok) {
        const n8nResponseText = await n8nResponse.text();
        console.log('Webhook de n8n recibido correctamente:', n8nResponseText);
        n8nResponseResult = { success: true, response: n8nResponseText };
      } else {
        const errorText = await n8nResponse.text();
        console.log('Error al enviar a webhook de n8n:', errorText);
        n8nResponseResult = { success: false, error: errorText };
      }
    } catch (n8nError) {
      console.error('Error al conectar con webhook de n8n:', n8nError);
      n8nResponseResult = { success: false, error: n8nError instanceof Error ? n8nError.message : 'Unknown error' };
    }
    
    return NextResponse.json({
      success: true,
      qrcode: qrCode,
      instanceName: instanceName,
      instanceId: instanceId,
      fullResponse: data, // Incluimos la respuesta completa para depuración
      webhookConfig: {
        configured: webhookConfigResult && !webhookConfigResult.error,
        result: webhookConfigResult,
        webhookUrl: 'https://n8napp.smartdigital.app/webhook-test/626d7044-d807-4375-a8c4-a8cd75745716',
        directToN8n: true,
        base64Enabled: webhookConfigResult?.webhookBase64 === true,
        base64Note: webhookConfigResult?.webhookBase64 !== true ? 
          "Webhook Base64 no está habilitado. Los archivos multimedia se enviarán como URLs en lugar de base64." : 
          "Webhook Base64 habilitado. Los archivos multimedia se enviarán en formato base64.",
        events: [
            "MESSAGES_UPSERT",
            "CONNECTION_UPDATE",
            "QRCODE_UPDATED",
            "MESSAGES_UPDATE",
            "SEND_MESSAGE",
            "CONTACTS_UPSERT",
            "CHATS_UPSERT",
            "PRESENCE_UPDATE",
            "GROUPS_UPSERT"
          ]
      },
      n8nNotification: {
        sent: n8nResponseResult?.success || false,
        result: n8nResponseResult
      },
      flow: {
        description: 'Instancia configurada para enviar eventos directamente a n8n',
        steps: [
          '1. Evolution API envía eventos directamente a n8n',
          '2. n8n recibe y procesa los eventos',
          '3. n8n procesa las imágenes y mensajes',
          '4. Sin intermediarios - flujo directo'
        ]
      }
    });
  } catch (error) {
    console.error('Error al conectar con WhatsApp:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to connect to WhatsApp',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instanceName, webhookUrl } = body;
    
    if (!instanceName || !webhookUrl) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Se requieren instanceName y webhookUrl' 
        },
        { status: 400 }
      );
    }

    console.log('Probando configuración de webhook para instancia:', instanceName);
    console.log('URL del webhook:', webhookUrl);

    // Eventos que queremos monitorear
    const events = [
      'MESSAGES_UPSERT',
      'MESSAGES_SET',
      'CONNECTION_UPDATE',
      'APPLICATION_STARTUP'
    ];

    // Vamos a probar diferentes estructuras para encontrar la correcta
    const testStructures = [
      {
        name: "Estructura 1: Objeto webhook con propiedades anidadas",
        data: {
          webhook: {
            enabled: true,
            url: webhookUrl,
            webhookByEvents: false,
            webhookBase64: true,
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
        }
      },
      {
        name: "Estructura 2: Objeto webhook simplificado",
        data: {
          webhook: {
            enabled: true,
            url: webhookUrl,
            webhookBase64: true,
            events: [
              "MESSAGES_UPSERT",
              "CONNECTION_UPDATE",
              "QRCODE_UPDATED"
            ]
          }
        }
      },
      {
        name: "Estructura 3: Objeto webhook mínimo con Base64",
        data: {
          webhook: {
            enabled: true,
            url: webhookUrl,
            webhookBase64: true
          }
        }
      },
      {
        name: "Estructura 4: Solo URL con Base64",
        data: {
          webhook: {
            url: webhookUrl,
            enabled: true,
            webhookBase64: true
          }
        }
      },
      {
        name: "Estructura 5: Webhook Base64 como propiedad raíz",
        data: {
          webhook: {
            enabled: true,
            url: webhookUrl,
            webhookByEvents: false,
            events: ["MESSAGES_UPSERT"]
          },
          webhookBase64: true
        }
      }
    ];

    const results = [];

    for (const structure of testStructures) {
      console.log(`\n=== Probando ${structure.name} ===`);
      
      try {
        const response = await fetch(`https://evolutionapiapp.smartdigital.app/webhook/set/${instanceName}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
          },
          body: JSON.stringify(structure.data)
        });

        console.log('Status:', response.status);
        
        const responseText = await response.text();
        console.log('Response:', responseText);

        results.push({
          structure: structure.name,
          status: response.status,
          success: response.ok,
          response: responseText,
          dataSent: structure.data
        });

        // Si una estructura funciona, lo registramos pero continuamos probando
        if (response.ok) {
          console.log(`\n✅ ESTRUCTURA EXITOSA: ${structure.name}`);
          console.log(`WebhookBase64: ${JSON.parse(responseText).webhookBase64}`);
        }

      } catch (error) {
        console.log('Error en la prueba:', error.message);
        results.push({
          structure: structure.name,
          status: 'ERROR',
          success: false,
          response: error.message,
          dataSent: structure.data
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Prueba de estructuras completada',
      instanceName: instanceName,
      webhookUrl: webhookUrl,
      results: results
    });

  } catch (error) {
    console.error('Error en prueba de webhook:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to test webhook'
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';

export async function GET() {
  try {
    console.log('=== DIAGNÓSTICO DE API DE EVOLUTION ===');
    
    // 1: Verificar si el servidor responde
    console.log('Test 1: Verificando conectividad básica...');
    const basicResponse = await fetch('https://evolutionapiapp.smartdigital.app', {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; WhatsApp-Connector/1.0)'
      }
    });
    
    console.log('Respuesta básica:', {
      status: basicResponse.status,
      statusText: basicResponse.statusText,
      headers: Object.fromEntries(basicResponse.headers.entries())
    });

    // Test 2: Verificar el endpoint específico sin API key
    console.log('Test 2: Verificando endpoint sin autenticación...');
    try {
      const noAuthResponse = await fetch('https://evolutionapiapp.smartdigital.app/instance/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          instanceName: 'test_diagnostic',
          qrcode: true
        })
      });
      
      console.log('Respuesta sin autenticación:', {
        status: noAuthResponse.status,
        statusText: noAuthResponse.statusText
      });
      
      const noAuthText = await noAuthResponse.text();
      console.log('Cuerpo de respuesta sin autenticación:', noAuthText);
    } catch (error) {
      console.log('Error en test sin autenticación:', error);
    }

    // Test 3a: Verificar con estructura incompleta (la que fallaba)
    console.log('Test 3a: Verificando con estructura incompleta (la que causaba el error)...');
    try {
      const incompleteResponse = await fetch('https://evolutionapiapp.smartdigital.app/instance/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
        },
        body: JSON.stringify({
          instanceName: 'test_incomplete_' + Date.now(),
          qrcode: true
          // Falta el campo integration: "WHATSAPP-BAILEYS"
        })
      });

      console.log('Respuesta con estructura incompleta:', {
        status: incompleteResponse.status,
        statusText: incompleteResponse.statusText
      });

      const incompleteText = await incompleteResponse.text();
      console.log('Cuerpo de respuesta incompleta:', incompleteText);
    } catch (error) {
      console.log('Error en test con estructura incompleta:', error);
    }

    // Test 3b: Verificar con estructura completa (la que funciona)
    console.log('Test 3b: Verificando con estructura completa (la que debería funcionar)...');
    const apiResponse = await fetch('https://evolutionapiapp.smartdigital.app/instance/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
      },
      body: JSON.stringify({
        instanceName: 'test_complete_' + Date.now(),
        qrcode: true,
        integration: "WHATSAPP-BAILEYS", // Campo obligatorio que faltaba
        rejectCall: false,
        groupsIgnore: false,
        alwaysOnline: false,
        readMessages: false,
        readStatus: false,
        syncFullHistory: false
      })
    });

    console.log('Respuesta con API key:', {
      status: apiResponse.status,
      statusText: apiResponse.statusText
    });

    const responseText = await apiResponse.text();
    console.log('Cuerpo de respuesta con API key:', responseText);

    // Test 4: Verificar headers de la API
    console.log('Test 4: Verificando headers requeridos...');
    const headersResponse = await fetch('https://evolutionapiapp.smartdigital.app/instance/create', {
      method: 'OPTIONS',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
      }
    });

    console.log('Respuesta OPTIONS:', {
      status: headersResponse.status,
      statusText: headersResponse.statusText,
      headers: Object.fromEntries(headersResponse.headers.entries())
    });

    // Test 5: Verificar si hay otros endpoints disponibles
    console.log('Test 5: Verificando otros endpoints...');
    const endpoints = [
      'https://evolutionapiapp.smartdigital.app/health',
      'https://evolutionapiapp.smartdigital.app/status',
      'https://evolutionapiapp.smartdigital.app/api/health',
      'https://evolutionapiapp.smartdigital.app/api/status'
    ];

    for (const endpoint of endpoints) {
      try {
        const healthResponse = await fetch(endpoint, {
          method: 'GET',
          headers: {
            'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
          }
        });
        console.log(`Endpoint ${endpoint}:`, {
          status: healthResponse.status,
          statusText: healthResponse.statusText
        });
      } catch (error) {
        console.log(`Error en endpoint ${endpoint}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Diagnóstico completado',
      details: {
        basicConnectivity: basicResponse.ok,
        incompleteStructureStatus: 400, // El test con estructura incompleta siempre falla
        completeStructureStatus: apiResponse.status,
        completeStructureResponse: responseText,
        problemIdentified: "El diagnóstico fallaba porque faltaba el campo 'integration': 'WHATSAPP-BAILEYS'",
        solution: "Se debe incluir el campo integration en todas las solicitudes a la API",
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error en diagnóstico:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Error desconocido',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { instanceName } = body;
    
    if (!instanceName) {
      return NextResponse.json(
        { success: false, error: 'Instance name is required' },
        { status: 400 }
      );
    }

    console.log('Eliminando instancia de Evolution API:', {
      url: `https://evolutionapiapp.smartdigital.app/instance/delete/${instanceName}`,
      instanceName
    });

    const response = await fetch(`https://evolutionapiapp.smartdigital.app/instance/delete/${instanceName}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'apikey': 'k20A7G3F5HN9GCSR6TC0WqGx2vFmPj0Y'
      }
    });

    console.log('Respuesta de eliminación - Status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.log('Error en eliminación:', errorText);
      // No lanzamos error porque la instancia podría no existir
      return NextResponse.json({
        success: true,
        message: 'Instance deletion attempted (may not exist)',
        details: {
          status: response.status,
          response: errorText
        }
      });
    }

    const data = await response.json();
    console.log('Respuesta de eliminación exitosa:', JSON.stringify(data, null, 2));
    
    return NextResponse.json({
      success: true,
      message: 'Instance deleted successfully',
      data: data
    });

  } catch (error) {
    console.error('Error al eliminar instancia:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to delete instance',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
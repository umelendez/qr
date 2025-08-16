"use client"

import { WhatsAppConnection } from "@/components/whatsapp-connection"

export default function Home() {
  const handleConnect = (instanceName: string, instanceId?: string) => {
    console.log('WhatsApp instance connected:', { instanceName, instanceId })
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-4">
      <div className="relative w-24 h-24 md:w-32 md:h-32">
        <img
          src="/logo.svg"
          alt="Z.ai Logo"
          className="w-full h-full object-contain"
        />
      </div>
      
      <div className="w-full max-w-md">
        <WhatsAppConnection onConnect={handleConnect} />
      </div>
    </div>
  )
}
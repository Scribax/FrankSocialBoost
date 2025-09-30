'use client';

import { useState } from 'react';
import OrderForm from '@/components/OrderForm';
import OrderStatus from '@/components/OrderStatus';
import { Instagram, Star, Shield, Clock } from 'lucide-react';

export default function Home() {
  const [orderStep, setOrderStep] = useState<'form' | 'status'>('form');
  const [orderId, setOrderId] = useState<string | null>(null);

  const handleOrderCreated = (id: string) => {
    setOrderId(id);
    setOrderStep('status');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-700">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full">
                <Instagram className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-200 to-purple-200 bg-clip-text text-transparent">
                InstaFollowers
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-5xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
              Compra Seguidores de
              <span className="bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent"> Instagram</span>
            </h2>
            <p className="text-xl md:text-2xl text-purple-100 mb-12 leading-relaxed">
              Aumenta tu alcance con seguidores <span className="text-pink-300 font-semibold">reales y de calidad</span>
            </p>
          </div>
          
          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="group">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="p-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full w-fit mx-auto mb-6">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Alta Calidad</h3>
                <p className="text-purple-100">Seguidores reales y activos que interactúan con tu contenido</p>
              </div>
            </div>
            <div className="group">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="p-4 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-full w-fit mx-auto mb-6">
                  <Clock className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">Entrega Rápida</h3>
                <p className="text-purple-100">Comenzamos la entrega en pocos minutos después del pago</p>
              </div>
            </div>
            <div className="group">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 hover:bg-white/20 transition-all duration-300 hover:scale-105">
                <div className="p-4 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full w-fit mx-auto mb-6">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">100% Seguro</h3>
                <p className="text-purple-100">Pago protegido con MercadoPago Argentina</p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Section */}
        <div className="max-w-md mx-auto">
          {orderStep === 'form' ? (
            <OrderForm onOrderCreated={handleOrderCreated} />
          ) : (
            <OrderStatus 
              orderId={orderId} 
              onBackToForm={() => setOrderStep('form')} 
            />
          )}
        </div>

        {/* Navigation */}
        <div className="text-center mt-12">
          {orderStep === 'status' && (
            <button
              onClick={() => setOrderStep('form')}
              className="inline-flex items-center px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white font-medium hover:bg-white/20 transition-all duration-300"
            >
              ← Hacer otra compra
            </button>
          )}
          <div className="mt-6">
            <button
              className="inline-flex items-center text-purple-200 hover:text-white font-medium transition-colors duration-300 underline underline-offset-4 decoration-purple-300 hover:decoration-white"
              onClick={() => {
                const email = prompt('Ingresa tu email para buscar tu orden:');
                if (email) {
                  window.location.href = `/order-lookup?email=${encodeURIComponent(email)}`;
                }
              }}
            >
              ¿Ya tienes una orden? Buscar por email
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-md border-t border-white/10 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="p-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full mr-3">
                <Instagram className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">InstaFollowers</h3>
            </div>
            <p className="text-purple-200 mb-4">&copy; 2024 InstaFollowers. Todos los derechos reservados.</p>
            <p className="text-purple-300 text-sm mb-6">
              Servicio de crecimiento social profesional y confiable
            </p>
            <div className="flex justify-center space-x-6 text-sm text-purple-200">
              <span>✓ Pagos seguros</span>
              <span>✓ Entrega rápida</span>
              <span>✓ Soporte 24/7</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

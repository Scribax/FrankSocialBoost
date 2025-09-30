'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Clock, Instagram, ArrowRight, RefreshCw, Mail, AlertTriangle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function PendingPage() {
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order');

  useEffect(() => {
    if (orderId) {
      fetchOrderStatus();
      
      // Auto-refresh every 30 seconds
      const interval = setInterval(fetchOrderStatus, 30000);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const fetchOrderStatus = async () => {
    try {
      setRefreshing(true);
      const response = await axios.get(`${BACKEND_URL}/api/order/${orderId}/status`);
      if (response.data.success) {
        setOrderInfo(response.data.order);
        
        // If payment is approved, redirect to success
        if (response.data.order.paymentStatus === 'approved') {
          toast.success('¡Pago confirmado! Redirigiendo...');
          setTimeout(() => router.push(`/success?order=${orderId}`), 2000);
        }
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Error al cargar la información de la orden');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleGoHome = () => {
    router.push('/');
  };

  const handleCheckStatus = () => {
    fetchOrderStatus();
  };

  const handleViewOrder = () => {
    if (orderId) {
      router.push(`/order-lookup?order=${orderId}`);
    }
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

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8">
          {loading ? (
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400 mx-auto mb-4"></div>
              <p className="text-purple-100">Verificando el estado de tu pago...</p>
            </div>
          ) : (
            <div className="text-center">
              {/* Pending Icon */}
              <div className="mx-auto mb-6">
                <div className="p-6 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full w-fit mx-auto animate-pulse">
                  <Clock className="w-16 h-16 text-white" />
                </div>
              </div>

              {/* Pending Message */}
              <h2 className="text-4xl font-bold text-white mb-4">
                Pago Pendiente ⏳
              </h2>
              
              <p className="text-xl text-purple-100 mb-8">
                Tu pago está siendo procesado
              </p>

              {/* Order Details */}
              {orderInfo && (
                <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8 text-left">
                  <h3 className="text-lg font-semibold text-white mb-4 text-center">
                    Detalles de tu compra
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-purple-200">Orden ID:</span>
                      <span className="text-white font-mono text-sm bg-black/20 px-2 py-1 rounded">
                        {orderInfo._id}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-200">Instagram:</span>
                      <span className="text-white font-semibold">
                        {orderInfo.instagramUrl.replace('https://instagram.com/', '@')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-200">Seguidores:</span>
                      <span className="text-white font-semibold">
                        {orderInfo.quantity.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-200">Precio:</span>
                      <span className="text-yellow-300 font-bold text-lg">
                        ${orderInfo.priceArs} ARS
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-purple-200">Estado:</span>
                      <span className="text-yellow-300 font-medium flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        Procesando pago
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Methods Info */}
              <div className="bg-yellow-500/10 backdrop-blur-md border border-yellow-400/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Métodos de pago pendientes
                </h3>
                <div className="text-left space-y-3 text-purple-100">
                  <div className="flex items-start">
                    <span className="text-yellow-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Transferencia bancaria</p>
                      <p className="text-sm text-purple-200">Puede tardar hasta 2 días hábiles en acreditarse</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-yellow-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Efectivo (Rapipago/Pago Fácil)</p>
                      <p className="text-sm text-purple-200">Confirmaremos cuando recibamos el pago</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-yellow-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Verificación bancaria</p>
                      <p className="text-sm text-purple-200">Tu banco está validando la transacción</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* What happens next */}
              <div className="bg-blue-500/10 backdrop-blur-md border border-blue-400/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 mr-2" />
                  ¿Qué sucede ahora?
                </h3>
                <div className="text-left space-y-3 text-purple-100">
                  <div className="flex items-start">
                    <span className="text-blue-300 mr-3 mt-1">1.</span>
                    <div>
                      <p className="font-medium">Esperamos la confirmación</p>
                      <p className="text-sm text-purple-200">MercadoPago procesará tu pago automáticamente</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-blue-300 mr-3 mt-1">2.</span>
                    <div>
                      <p className="font-medium">Te notificamos</p>
                      <p className="text-sm text-purple-200">Recibirás un email cuando se confirme el pago</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-blue-300 mr-3 mt-1">3.</span>
                    <div>
                      <p className="font-medium">Iniciamos la entrega</p>
                      <p className="text-sm text-purple-200">Tus seguidores comenzarán a llegar inmediatamente</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Auto-refresh notice */}
              <div className="bg-green-500/10 backdrop-blur-md border border-green-400/20 rounded-xl p-4 mb-8">
                <p className="text-green-200 text-sm flex items-center justify-center">
                  <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing 
                    ? 'Actualizando estado...' 
                    : 'Esta página se actualiza automáticamente cada 30 segundos'
                  }
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleCheckStatus}
                  disabled={refreshing}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 font-semibold text-lg flex items-center justify-center disabled:opacity-50"
                >
                  <RefreshCw className={`mr-2 w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Verificando...' : 'Verificar estado'}
                </button>
                {orderInfo && (
                  <button
                    onClick={handleViewOrder}
                    className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 text-white py-4 px-6 rounded-xl hover:bg-white/20 transition-all duration-300 font-medium"
                  >
                    Ver mi orden
                  </button>
                )}
                <button
                  onClick={handleGoHome}
                  className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 text-white py-4 px-6 rounded-xl hover:bg-white/20 transition-all duration-300 font-medium flex items-center justify-center"
                >
                  Ir al inicio
                </button>
              </div>

              {/* Contact Info */}
              <div className="mt-8 p-4 bg-white/5 backdrop-blur-md border border-white/20 rounded-xl">
                <div className="flex items-center justify-center mb-2">
                  <Mail className="w-5 h-5 text-purple-300 mr-2" />
                  <p className="text-purple-200 text-sm font-medium">
                    Mantendremos tu orden reservada
                  </p>
                </div>
                <p className="text-purple-300 text-xs">
                  Si tienes dudas sobre tu pago, guarda el ID de orden y contáctanos
                </p>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black/30 backdrop-blur-md border-t border-white/10 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-purple-200 text-sm">
              Tu orden está segura. Te notificaremos tan pronto como se confirme el pago.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
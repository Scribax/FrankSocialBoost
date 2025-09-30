'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, Instagram, ArrowRight, RefreshCw, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function SuccessPage() {
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get('order');

  useEffect(() => {
    if (orderId) {
      fetchOrderStatus();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const fetchOrderStatus = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/order/${orderId}/status`);
      if (response.data.success) {
        setOrderInfo(response.data.order);
      }
    } catch (error) {
      console.error('Error fetching order:', error);
      toast.error('Error al cargar la información de la orden');
    } finally {
      setLoading(false);
    }
  };

  const handleGoHome = () => {
    router.push('/');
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
              {/* Success Icon */}
              <div className="mx-auto mb-6">
                <div className="p-6 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full w-fit mx-auto">
                  <CheckCircle className="w-16 h-16 text-white" />
                </div>
              </div>

              {/* Success Message */}
              <h2 className="text-4xl font-bold text-white mb-4">
                ¡Pago Exitoso! 🎉
              </h2>
              
              <p className="text-xl text-purple-100 mb-8">
                Tu compra ha sido procesada correctamente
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
                      <span className="text-purple-200">Precio pagado:</span>
                      <span className="text-green-300 font-bold text-lg">
                        ${orderInfo.priceArs} ARS
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* What happens next */}
              <div className="bg-blue-500/10 backdrop-blur-md border border-blue-400/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
                  <RefreshCw className="w-5 h-5 mr-2" />
                  ¿Qué sucede ahora?
                </h3>
                <div className="text-left space-y-3 text-purple-100">
                  <div className="flex items-start">
                    <span className="text-green-300 mr-3 mt-1">✓</span>
                    <div>
                      <p className="font-medium">Pago confirmado</p>
                      <p className="text-sm text-purple-200">Tu pago ha sido procesado exitosamente</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-yellow-300 mr-3 mt-1">⏳</span>
                    <div>
                      <p className="font-medium">Procesando orden</p>
                      <p className="text-sm text-purple-200">Estamos iniciando la entrega de tus seguidores</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-blue-300 mr-3 mt-1">📧</span>
                    <div>
                      <p className="font-medium">Notificaciones por email</p>
                      <p className="text-sm text-purple-200">Te mantendremos informado sobre el progreso</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Important Info */}
              <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center justify-center">
                  <Mail className="w-5 h-5 mr-2" />
                  Información importante
                </h3>
                <div className="text-purple-200 space-y-2 text-sm">
                  <p>• Los seguidores comenzarán a llegar en los próximos minutos</p>
                  <p>• Asegúrate de que tu cuenta de Instagram sea pública</p>
                  <p>• Recibirás actualizaciones por email sobre el progreso</p>
                  <p>• Guarda el ID de tu orden para futuras consultas</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleViewOrder}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 font-semibold text-lg flex items-center justify-center"
                >
                  Ver estado de mi orden
                  <ArrowRight className="ml-2 w-5 h-5" />
                </button>
                <button
                  onClick={handleGoHome}
                  className="flex-1 bg-white/10 backdrop-blur-md border border-white/20 text-white py-4 px-6 rounded-xl hover:bg-white/20 transition-all duration-300 font-medium"
                >
                  Hacer otra compra
                </button>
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
              ¿Tienes preguntas? Guarda tu ID de orden y contáctanos.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
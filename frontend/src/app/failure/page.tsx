'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { XCircle, Instagram, ArrowLeft, RefreshCw, HelpCircle, CreditCard } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function FailurePage() {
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

  const handleTryAgain = () => {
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
              {/* Failure Icon */}
              <div className="mx-auto mb-6">
                <div className="p-6 bg-gradient-to-r from-red-500 to-red-600 rounded-full w-fit mx-auto">
                  <XCircle className="w-16 h-16 text-white" />
                </div>
              </div>

              {/* Failure Message */}
              <h2 className="text-4xl font-bold text-white mb-4">
                Pago No Completado
              </h2>
              
              <p className="text-xl text-purple-100 mb-8">
                No se pudo procesar tu pago en esta ocasión
              </p>

              {/* Order Details */}
              {orderInfo && (
                <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-8 text-left">
                  <h3 className="text-lg font-semibold text-white mb-4 text-center">
                    Detalles de la orden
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
                      <span className="text-red-300 font-medium">
                        Pago no completado
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Common Reasons */}
              <div className="bg-orange-500/10 backdrop-blur-md border border-orange-400/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5 mr-2" />
                  Posibles causas
                </h3>
                <div className="text-left space-y-3 text-purple-100">
                  <div className="flex items-start">
                    <span className="text-orange-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Fondos insuficientes</p>
                      <p className="text-sm text-purple-200">Tu tarjeta no tiene saldo disponible</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-orange-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Datos incorrectos</p>
                      <p className="text-sm text-purple-200">Verifica la información de tu tarjeta</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-orange-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Límites de seguridad</p>
                      <p className="text-sm text-purple-200">Tu banco puede haber bloqueado la transacción</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-orange-300 mr-3 mt-1">•</span>
                    <div>
                      <p className="font-medium">Sesión expirada</p>
                      <p className="text-sm text-purple-200">La sesión de pago se cerró por inactividad</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* What to do next */}
              <div className="bg-blue-500/10 backdrop-blur-md border border-blue-400/20 rounded-xl p-6 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  ¿Qué puedes hacer?
                </h3>
                <div className="text-left space-y-3 text-purple-100">
                  <div className="flex items-start">
                    <span className="text-green-300 mr-3 mt-1">✓</span>
                    <div>
                      <p className="font-medium">Verificar datos de la tarjeta</p>
                      <p className="text-sm text-purple-200">Asegúrate de que los datos sean correctos</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-green-300 mr-3 mt-1">✓</span>
                    <div>
                      <p className="font-medium">Intentar otro método de pago</p>
                      <p className="text-sm text-purple-200">Prueba con otra tarjeta o método</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="text-green-300 mr-3 mt-1">✓</span>
                    <div>
                      <p className="font-medium">Contactar tu banco</p>
                      <p className="text-sm text-purple-200">Si persiste, consulta con tu entidad bancaria</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Important Note */}
              <div className="bg-red-500/10 backdrop-blur-md border border-red-400/20 rounded-xl p-4 mb-8">
                <p className="text-red-200 text-sm">
                  <strong>Nota:</strong> No se realizó ningún cargo a tu cuenta. Tu orden quedará pendiente hasta que completes el pago.
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleTryAgain}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 text-white py-4 px-6 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 font-semibold text-lg flex items-center justify-center"
                >
                  <RefreshCw className="mr-2 w-5 h-5" />
                  Intentar nuevamente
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
                  <ArrowLeft className="mr-2 w-4 h-4" />
                  Ir al inicio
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
              ¿Necesitas ayuda? Guarda tu ID de orden y contáctanos para asistencia.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Instagram, Search, ArrowLeft, Mail } from 'lucide-react';
import axios from 'axios';
import OrderStatus from '@/components/OrderStatus';

interface SearchFormData {
  email: string;
}

interface Order {
  _id: string;
  instagramUrl: string;
  email: string;
  quantity: number;
  priceArs: number;
  paymentStatus: 'pending' | 'approved' | 'rejected';
  smmOrderId?: string;
  smmStatus?: 'pending' | 'processing' | 'completed' | 'partial' | 'cancelled';
  createdAt: string;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function OrderLookupPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm<SearchFormData>();

  // Pre-fill email from URL params
  useEffect(() => {
    const email = searchParams.get('email');
    if (email) {
      setValue('email', email);
      searchOrders(email);
    }
  }, [searchParams, setValue]);

  const searchOrders = async (email: string) => {
    setLoading(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/find-order?email=${encodeURIComponent(email)}`);
      if (response.data.success) {
        setOrders(response.data.orders);
        if (response.data.orders.length === 0) {
          toast.error('No se encontraron órdenes para este email');
        }
      } else {
        toast.error(response.data.message || 'Error al buscar órdenes');
        setOrders([]);
      }
    } catch (error: any) {
      console.error('Error searching orders:', error);
      toast.error(error.response?.data?.message || 'Error al buscar órdenes');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (data: SearchFormData) => {
    searchOrders(data.email);
  };

  const getStatusBadge = (paymentStatus: string, smmStatus?: string) => {
    if (paymentStatus === 'pending') {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">Esperando pago</span>;
    } else if (paymentStatus === 'rejected') {
      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Pago rechazado</span>;
    } else if (paymentStatus === 'approved') {
      if (!smmStatus || smmStatus === 'pending') {
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">Procesando</span>;
      } else if (smmStatus === 'processing') {
        return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">Entregando</span>;
      } else if (smmStatus === 'completed') {
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Completado</span>;
      } else if (smmStatus === 'partial') {
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">Parcial</span>;
      } else if (smmStatus === 'cancelled') {
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">Cancelado</span>;
      }
    }
    return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs font-medium rounded-full">Desconocido</span>;
  };

  if (selectedOrderId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-center">
              <Instagram className="w-8 h-8 text-pink-500 mr-2" />
              <h1 className="text-2xl font-bold text-gray-900">InstaFollowers</h1>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 py-8">
          <OrderStatus 
            orderId={selectedOrderId} 
            onBackToForm={() => setSelectedOrderId(null)} 
          />
        </main>
      </div>
    );
  }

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

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Back to Home */}
        <div className="mb-6">
          <button
            onClick={() => router.push('/')}
            className="flex items-center text-purple-600 hover:text-purple-800 font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al inicio
          </button>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="text-center mb-6">
            <Search className="w-12 h-12 text-purple-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Buscar mis Órdenes
            </h2>
            <p className="text-gray-600">
              Ingresa tu email para ver todas tus órdenes
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="max-w-md mx-auto">
            <div className="mb-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email de contacto
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  {...register('email', {
                    required: 'El email es requerido',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Por favor ingresa un email válido'
                    }
                  })}
                  type="email"
                  id="email"
                  placeholder="tu@email.com"
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-4 rounded-md font-medium hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Buscando...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 mr-2" />
                  Buscar órdenes
                </>
              )}
            </button>
          </form>
        </div>

        {/* Orders List */}
        {orders.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              Órdenes encontradas ({orders.length})
            </h3>

            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedOrderId(order._id)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-gray-900">
                        {order.instagramUrl.replace('https://instagram.com/', '@')}
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.quantity.toLocaleString()} seguidores - ${order.priceArs} ARS
                      </p>
                    </div>
                    {getStatusBadge(order.paymentStatus, order.smmStatus)}
                  </div>

                  <div className="flex justify-between items-center text-sm text-gray-500">
                    <span>ID: {order._id}</span>
                    <span>{new Date(order.createdAt).toLocaleDateString('es-AR')}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Haz clic en cualquier orden para ver su estado detallado.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
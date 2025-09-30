'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { CheckCircle, Clock, AlertCircle, RefreshCw, Mail } from 'lucide-react';
import axios from 'axios';

interface OrderStatusProps {
  orderId: string | null;
  onBackToForm: () => void;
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

export default function OrderStatus({ orderId, onBackToForm }: OrderStatusProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrderStatus = async () => {
    if (!orderId) return;
    
    setRefreshing(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/order/${orderId}/status`);
      if (response.data.success) {
        setOrder(response.data.order);
      } else {
        toast.error('No se pudo cargar la información de la orden');
      }
    } catch (error: any) {
      console.error('Error fetching order status:', error);
      toast.error('Error al cargar el estado de la orden');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrderStatus();
    
    // Auto-refresh every 30 seconds if order is still processing
    const interval = setInterval(() => {
      if (order && (order.paymentStatus === 'approved' && order.smmStatus && ['pending', 'processing', 'partial'].includes(order.smmStatus))) {
        fetchOrderStatus();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [orderId, order?.smmStatus]);

  const getPaymentStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return {
          icon: Clock,
          text: 'Esperando pago',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50'
        };
      case 'approved':
        return {
          icon: CheckCircle,
          text: 'Pago confirmado',
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        };
      case 'rejected':
        return {
          icon: AlertCircle,
          text: 'Pago rechazado',
          color: 'text-red-600',
          bgColor: 'bg-red-50'
        };
      default:
        return {
          icon: Clock,
          text: 'Estado desconocido',
          color: 'text-gray-600',
          bgColor: 'bg-gray-50'
        };
    }
  };

  const getSmmStatusInfo = (status?: string) => {
    switch (status) {
      case 'pending':
        return {
          icon: Clock,
          text: 'Orden procesándose',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50'
        };
      case 'processing':
        return {
          icon: RefreshCw,
          text: 'Entregando seguidores',
          color: 'text-blue-600',
          bgColor: 'bg-blue-50'
        };
      case 'completed':
        return {
          icon: CheckCircle,
          text: 'Entrega completada',
          color: 'text-green-600',
          bgColor: 'bg-green-50'
        };
      case 'partial':
        return {
          icon: AlertCircle,
          text: 'Entrega parcial',
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-50'
        };
      case 'cancelled':
        return {
          icon: AlertCircle,
          text: 'Orden cancelada',
          color: 'text-red-600',
          bgColor: 'bg-red-50'
        };
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-400 mx-auto mb-4"></div>
        <p className="text-purple-100">Cargando información de la orden...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8 text-center">
        <AlertCircle className="w-12 h-12 text-pink-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">
          Orden no encontrada
        </h3>
        <p className="text-purple-100 mb-6">
          No se pudo encontrar la información de esta orden.
        </p>
        <button
          onClick={onBackToForm}
          className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 font-medium"
        >
          Volver al formulario
        </button>
      </div>
    );
  }

  const paymentStatus = getPaymentStatusInfo(order.paymentStatus);
  const smmStatus = getSmmStatusInfo(order.smmStatus);

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8">
      <div className="text-center mb-8">
        <h3 className="text-3xl font-bold text-white mb-3">
          Estado de tu Orden
        </h3>
        <p className="text-purple-200 bg-black/20 rounded-full px-4 py-2 inline-block font-mono text-sm">
          ID: {order._id}
        </p>
      </div>

      {/* Order Details */}
      <div className="space-y-6 mb-8">
        <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6">
          <h4 className="font-bold text-white mb-4 text-lg">Detalles de la orden</h4>
          <div className="grid gap-3">
            <div className="flex justify-between items-center py-2">
              <span className="text-purple-200 flex items-center"><Instagram className="w-4 h-4 mr-2" />Instagram:</span>
              <span className="font-semibold text-white bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">{order.instagramUrl.replace('https://instagram.com/', '@')}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-purple-200">Seguidores:</span>
              <span className="font-semibold text-white">{order.quantity.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-purple-200">Precio:</span>
              <span className="font-bold text-green-300 text-lg">${order.priceArs} ARS</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-purple-200">Fecha:</span>
              <span className="font-medium text-white">{new Date(order.createdAt).toLocaleDateString('es-AR')}</span>
            </div>
          </div>
        </div>

        {/* Payment Status */}
        <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6">
          <div className="flex items-center">
            <div className={`p-3 rounded-full mr-4 ${paymentStatus.color === 'text-green-600' ? 'bg-green-500/20' : paymentStatus.color === 'text-yellow-600' ? 'bg-yellow-500/20' : 'bg-red-500/20'}`}>
              <paymentStatus.icon className={`w-6 h-6 ${paymentStatus.color === 'text-green-600' ? 'text-green-400' : paymentStatus.color === 'text-yellow-600' ? 'text-yellow-400' : 'text-red-400'}`} />
            </div>
            <div>
              <h4 className="font-bold text-white text-lg">Estado del Pago</h4>
              <p className={`text-sm font-medium ${paymentStatus.color === 'text-green-600' ? 'text-green-300' : paymentStatus.color === 'text-yellow-600' ? 'text-yellow-300' : 'text-red-300'}`}>{paymentStatus.text}</p>
            </div>
          </div>
        </div>

        {/* SMM Status */}
        {order.paymentStatus === 'approved' && smmStatus && (
          <div className="bg-white/5 backdrop-blur-md border border-white/20 rounded-xl p-6">
            <div className="flex items-center">
              <div className={`p-3 rounded-full mr-4 ${smmStatus.color === 'text-green-600' ? 'bg-green-500/20' : smmStatus.color === 'text-blue-600' ? 'bg-blue-500/20' : smmStatus.color === 'text-yellow-600' ? 'bg-yellow-500/20' : 'bg-red-500/20'}`}>
                <smmStatus.icon className={`w-6 h-6 ${smmStatus.color === 'text-green-600' ? 'text-green-400' : smmStatus.color === 'text-blue-600' ? 'text-blue-400' : smmStatus.color === 'text-yellow-600' ? 'text-yellow-400' : 'text-red-400'}`} />
              </div>
              <div>
                <h4 className="font-bold text-white text-lg">Estado de Entrega</h4>
                <p className={`text-sm font-medium ${smmStatus.color === 'text-green-600' ? 'text-green-300' : smmStatus.color === 'text-blue-600' ? 'text-blue-300' : smmStatus.color === 'text-yellow-600' ? 'text-yellow-300' : 'text-red-300'}`}>{smmStatus.text}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="space-y-4">
        <button
          onClick={fetchOrderStatus}
          disabled={refreshing}
          className="w-full flex items-center justify-center px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white hover:bg-white/20 disabled:opacity-50 transition-all duration-300 font-medium"
        >
          <RefreshCw className={`w-5 h-5 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Actualizando...' : 'Actualizar estado'}
        </button>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onBackToForm}
            className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-4 py-3 rounded-xl hover:bg-white/20 transition-all duration-300 font-medium"
          >
            Nueva orden
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(`ID: ${order._id}`);
              toast.success('ID copiado al portapapeles');
            }}
            className="bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-3 rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all duration-300 font-medium"
          >
            Copiar ID
          </button>
        </div>
      </div>

      {/* Information */}
      <div className="mt-6 p-6 bg-blue-500/10 backdrop-blur-md border border-blue-400/20 rounded-xl">
        <div className="flex items-start">
          <div className="p-2 bg-blue-500/20 rounded-full mr-3">
            <Mail className="w-5 h-5 text-blue-300" />
          </div>
          <div>
            <p className="text-sm text-white font-semibold mb-2">
              Actualizaciones por email
            </p>
            <p className="text-sm text-blue-200">
              Te enviaremos notificaciones a <strong className="text-blue-100">{order.email}</strong> sobre el progreso de tu orden.
            </p>
          </div>
        </div>
      </div>

      {/* Support Info */}
      {(order.paymentStatus === 'rejected' || order.smmStatus === 'cancelled') && (
        <div className="mt-4 p-6 bg-red-500/10 backdrop-blur-md border border-red-400/20 rounded-xl">
          <p className="text-sm font-semibold text-white mb-2">
            🆘 ¿Necesitas ayuda?
          </p>
          <p className="text-sm text-red-200">
            Si tienes problemas con tu orden, guarda el ID: <code className="bg-red-500/20 text-red-100 px-2 py-1 rounded font-mono">{order._id}</code> y contáctanos.
          </p>
        </div>
      )}
    </div>
  );
}
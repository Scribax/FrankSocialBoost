'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { Instagram, ShoppingCart, ArrowRight } from 'lucide-react';
import axios from 'axios';

interface OrderFormData {
  instagramUrl: string;
  email: string;
  quantity: number;
}

interface OrderFormProps {
  onOrderCreated: (orderId: string) => void;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000';

export default function OrderForm({ onOrderCreated }: OrderFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [pricing, setPricing] = useState<any>(null);
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<OrderFormData>({
    defaultValues: {
      quantity: 100
    }
  });

  const quantity = watch('quantity');

  // Fetch pricing when quantity changes
  const fetchPricing = async (qty: number) => {
    try {
      const response = await axios.get(`${BACKEND_URL}/api/pricing?quantity=${qty}`);
      setPricing(response.data);
    } catch (error) {
      console.error('Error fetching pricing:', error);
    }
  };

  // Load pricing on component mount and quantity change
  React.useEffect(() => {
    if (quantity && quantity > 0) {
      fetchPricing(quantity);
    }
  }, [quantity]);

  const onSubmit = async (data: OrderFormData) => {
    setIsLoading(true);
    
    try {
      // Validate Instagram URL format
      const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/([a-zA-Z0-9._]+)\/?$/;
      if (!instagramRegex.test(data.instagramUrl)) {
        toast.error('Por favor ingresa una URL válida de Instagram (ej: https://instagram.com/usuario)');
        setIsLoading(false);
        return;
      }

      const response = await axios.post(`${BACKEND_URL}/api/create-order`, {
        instagramUrl: data.instagramUrl,
        email: data.email,
        quantity: data.quantity
      });

      if (response.data.success) {
        // Redirect to MercadoPago
        window.location.href = response.data.paymentUrl;
      } else {
        toast.error(response.data.message || 'Error al crear la orden');
      }
    } catch (error: any) {
      console.error('Error creating order:', error);
      toast.error(error.response?.data?.message || 'Error al crear la orden');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8">
      <div className="text-center mb-8">
        <div className="p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full w-fit mx-auto mb-6">
          <ShoppingCart className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-3xl font-bold text-white mb-3">
          Comprar Seguidores
        </h3>
        <p className="text-purple-100 text-lg">
          Completa el formulario para realizar tu pedido
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Instagram URL */}
        <div>
          <label htmlFor="instagramUrl" className="block text-sm font-semibold text-white mb-3">
            URL de tu Instagram
          </label>
          <div className="relative">
            <Instagram className="absolute left-4 top-4 h-5 w-5 text-purple-300" />
            <input
              {...register('instagramUrl', {
                required: 'La URL de Instagram es requerida',
                pattern: {
                  value: /^https?:\/\/(www\.)?instagram\.com\/([a-zA-Z0-9._]+)\/?$/,
                  message: 'Por favor ingresa una URL válida de Instagram'
                }
              })}
              type="url"
              id="instagramUrl"
              placeholder="https://instagram.com/tu_usuario"
              className="pl-12 w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent backdrop-blur-md transition-all duration-300"
            />
          </div>
          {errors.instagramUrl && (
            <p className="mt-2 text-sm text-pink-300">{errors.instagramUrl.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-white mb-3">
            Email de contacto
          </label>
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
            className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent backdrop-blur-md transition-all duration-300"
          />
          {errors.email && (
            <p className="mt-2 text-sm text-pink-300">{errors.email.message}</p>
          )}
        </div>

        {/* Quantity Selector */}
        <div>
          <label htmlFor="quantity" className="block text-sm font-semibold text-white mb-3">
            Cantidad de seguidores
          </label>
          <select
            {...register('quantity', {
              required: 'Selecciona una cantidad',
              min: { value: 1, message: 'La cantidad mínima es 1' }
            })}
            id="quantity"
            className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-pink-400 focus:border-transparent backdrop-blur-md transition-all duration-300 appearance-none cursor-pointer"
          >
            <option value={100} className="bg-gray-800 text-white">100 seguidores</option>
            <option value={250} className="bg-gray-800 text-white">250 seguidores</option>
            <option value={500} className="bg-gray-800 text-white">500 seguidores</option>
            <option value={1000} className="bg-gray-800 text-white">1,000 seguidores</option>
            <option value={2500} className="bg-gray-800 text-white">2,500 seguidores</option>
            <option value={5000} className="bg-gray-800 text-white">5,000 seguidores</option>
            <option value={10000} className="bg-gray-800 text-white">10,000 seguidores</option>
          </select>
          {errors.quantity && (
            <p className="mt-2 text-sm text-pink-300">{errors.quantity.message}</p>
          )}
        </div>

        {/* Pricing Display */}
        {pricing && (
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-md border border-white/30 rounded-xl p-6">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-white">
                {quantity?.toLocaleString()} seguidores
              </span>
              <span className="text-3xl font-bold bg-gradient-to-r from-pink-300 to-purple-300 bg-clip-text text-transparent">
                ${pricing.price_ars} ARS
              </span>
            </div>
            <div className="mt-3 text-sm text-purple-200 space-y-1">
              <p>Precio por seguidor: ${(pricing.price_ars / quantity).toFixed(4)} ARS</p>
              <p className="flex items-center"><span className="text-green-300">✓</span> <span className="ml-1">Entrega inmediata</span></p>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !pricing}
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white py-4 px-6 rounded-xl font-bold text-lg transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-pink-300/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-xl hover:shadow-2xl transform hover:scale-105 disabled:transform-none"
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
              Procesando...
            </>
          ) : (
            <>
              <span className="mr-2">🔒</span>
              Pagar con MercadoPago
              <ArrowRight className="ml-3 h-6 w-6" />
            </>
          )}
        </button>
      </form>

      {/* Info */}
      <div className="mt-8 p-6 bg-white/5 backdrop-blur-md border border-white/20 rounded-xl">
        <p className="text-sm font-semibold text-white mb-3 flex items-center">
          <span className="text-lg mr-2">📋</span>
          Información importante
        </p>
        <ul className="text-sm text-purple-200 space-y-2">
          <li className="flex items-center">
            <span className="text-green-300 mr-2">✓</span>
            Tu cuenta debe ser pública durante la entrega
          </li>
          <li className="flex items-center">
            <span className="text-green-300 mr-2">✓</span>
            Los seguidores comenzarán a llegar en pocos minutos
          </li>
          <li className="flex items-center">
            <span className="text-green-300 mr-2">✓</span>
            Recibirás actualizaciones por email
          </li>
          <li className="flex items-center">
            <span className="text-green-300 mr-2">✓</span>
            El proceso es 100% seguro y discreto
          </li>
        </ul>
      </div>
    </div>
  );
}
const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  // Información del cliente
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  instagramUsername: {
    type: String,
    required: true,
    trim: true
  },
  instagramUrl: {
    type: String,
    required: true,
    trim: true
  },
  
  // Detalles del pedido
  followersQuantity: {
    type: Number,
    required: true,
    min: 100,
    max: 10000
  },
  totalPrice: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'ARS'
  },
  
  // Estado del pago
  paymentStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending'
  },
  mercadopagoId: {
    type: String,
    default: null
  },
  paymentUrl: {
    type: String,
    default: null
  },
  
  // Estado del servicio SMM
  smmOrderId: {
    type: String,
    default: null
  },
  smmStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  deliveryStatus: {
    type: String,
    enum: ['waiting_payment', 'in_progress', 'completed', 'failed'],
    default: 'waiting_payment'
  },
  
  // Metadata
  startCount: {
    type: Number,
    default: null
  },
  currentCount: {
    type: Number,
    default: null
  },
  remainingCount: {
    type: Number,
    default: null
  },
  
  // Fechas importantes
  paidAt: {
    type: Date,
    default: null
  },
  startedAt: {
    type: Date,
    default: null
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Índices para búsquedas rápidas
orderSchema.index({ email: 1 });
orderSchema.index({ mercadopagoId: 1 });
orderSchema.index({ smmOrderId: 1 });
orderSchema.index({ paymentStatus: 1 });

// Método para calcular progreso
orderSchema.virtual('progress').get(function() {
  if (this.deliveryStatus === 'completed') return 100;
  if (this.deliveryStatus === 'waiting_payment' || this.deliveryStatus === 'failed') return 0;
  
  if (this.startCount && this.currentCount) {
    const delivered = this.currentCount - this.startCount;
    return Math.min(100, Math.max(0, (delivered / this.followersQuantity) * 100));
  }
  
  return this.deliveryStatus === 'in_progress' ? 25 : 0;
});

module.exports = mongoose.model('Order', orderSchema);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');

// Services
const smmService = require('./services/smmService');
const mercadopagoService = require('./services/mercadopagoService');

// Models
const Order = require('./models/Order');

const app = express();

// Middleware básico
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Instagram Followers Service API',
    timestamp: new Date().toISOString()
  });
});

// Endpoint para obtener precio
app.get('/api/pricing', async (req, res) => {
  try {
    const { quantity } = req.query;
    
    if (!quantity || quantity < 100 || quantity > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be between 100 and 10000'
      });
    }

    const price = smmService.calculatePrice(parseInt(quantity));
    const formattedPrice = mercadopagoService.formatPrice(price);

    res.json({
      success: true,
      data: {
        quantity: parseInt(quantity),
        price: price,
        formattedPrice: formattedPrice,
        currency: 'ARS'
      }
    });
  } catch (error) {
    console.error('Pricing Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to calculate price'
    });
  }
});

// Endpoint para crear orden y pago
app.post('/api/create-order', async (req, res) => {
  try {
    const { email, instagramUrl, followersQuantity } = req.body;

    // Validaciones básicas
    if (!email || !instagramUrl || !followersQuantity) {
      return res.status(400).json({
        success: false,
        message: 'Email, Instagram URL and quantity are required'
      });
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Validar URL de Instagram
    if (!smmService.isValidInstagramUrl(instagramUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid Instagram profile URL'
      });
    }

    // Validar cantidad
    const quantity = parseInt(followersQuantity);
    if (quantity < 100 || quantity > 10000) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be between 100 and 10000 followers'
      });
    }

    // Extraer username de Instagram
    const instagramUsername = smmService.extractInstagramUsername(instagramUrl);
    
    // Calcular precio
    const totalPrice = smmService.calculatePrice(quantity);

    // Crear orden en la base de datos
    const order = new Order({
      email: email.toLowerCase(),
      instagramUsername: instagramUsername,
      instagramUrl: instagramUrl,
      followersQuantity: quantity,
      totalPrice: totalPrice
    });

    await order.save();

    // Crear preferencia de pago en MercadoPago
    const preference = await mercadopagoService.createPaymentPreference({
      orderId: order._id.toString(),
      email: order.email,
      instagramUsername: order.instagramUsername,
      followersQuantity: order.followersQuantity,
      totalPrice: order.totalPrice
    });

    // Guardar datos de MercadoPago
    order.mercadopagoId = preference.id;
    order.paymentUrl = mercadopagoService.getPaymentUrl(preference);
    await order.save();

    res.json({
      success: true,
      data: {
        orderId: order._id,
        paymentUrl: order.paymentUrl,
        totalPrice: order.totalPrice,
        formattedPrice: mercadopagoService.formatPrice(order.totalPrice),
        followersQuantity: order.followersQuantity,
        instagramUsername: order.instagramUsername
      }
    });

  } catch (error) {
    console.error('Create Order Error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create order'
    });
  }
});

// Webhook de MercadoPago
app.post('/webhook/mercadopago', async (req, res) => {
  try {
    console.log('📥 Webhook received:', req.body);

    const webhookData = await mercadopagoService.processWebhook(req.body);
    
    if (!webhookData) {
      return res.status(200).json({ success: true });
    }

    // Buscar la orden
    const order = await Order.findById(webhookData.externalReference);
    
    if (!order) {
      console.error('Order not found:', webhookData.externalReference);
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Actualizar estado del pago
    order.paymentStatus = webhookData.status;
    
    if (mercadopagoService.isPaymentApproved(webhookData.status)) {
      order.paidAt = new Date();
      order.deliveryStatus = 'in_progress';
      
      try {
        // Crear orden en SMM API
        const smmOrder = await smmService.createFollowersOrder(
          order.instagramUrl, 
          order.followersQuantity
        );
        
        order.smmOrderId = smmOrder.orderId;
        order.smmStatus = 'processing';
        order.startedAt = new Date();
        
        console.log(`✅ SMM Order created: ${smmOrder.orderId} for order ${order._id}`);
        
      } catch (smmError) {
        console.error('SMM Order Error:', smmError);
        order.deliveryStatus = 'failed';
        order.smmStatus = 'failed';
      }
    }

    await order.save();
    
    res.status(200).json({ success: true });

  } catch (error) {
    console.error('Webhook Error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
});

// Endpoint para consultar estado de orden
app.get('/api/order/:orderId/status', async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Si hay orden SMM, obtener estado actual
    if (order.smmOrderId && order.paymentStatus === 'approved') {
      try {
        const smmStatus = await smmService.getOrderStatus(order.smmOrderId);
        
        // Actualizar datos
        order.startCount = smmStatus.startCount || order.startCount;
        order.remainingCount = smmStatus.remains ? parseInt(smmStatus.remains) : null;
        
        if (order.startCount) {
          order.currentCount = order.startCount + (order.followersQuantity - (order.remainingCount || 0));
        }
        
        // Actualizar estado de entrega
        if (smmStatus.status === 'Completed') {
          order.deliveryStatus = 'completed';
          order.smmStatus = 'completed';
          order.completedAt = new Date();
        }
        
        await order.save();
      } catch (smmError) {
        console.error('SMM Status Error:', smmError);
      }
    }

    res.json({
      success: true,
      data: {
        orderId: order._id,
        email: order.email,
        instagramUsername: order.instagramUsername,
        followersQuantity: order.followersQuantity,
        totalPrice: order.totalPrice,
        formattedPrice: mercadopagoService.formatPrice(order.totalPrice),
        paymentStatus: order.paymentStatus,
        deliveryStatus: order.deliveryStatus,
        progress: order.progress,
        startCount: order.startCount,
        currentCount: order.currentCount,
        createdAt: order.createdAt,
        paidAt: order.paidAt,
        completedAt: order.completedAt
      }
    });

  } catch (error) {
    console.error('Order Status Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get order status'
    });
  }
});

// Endpoint para buscar orden por email
app.post('/api/find-order', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const orders = await Order.find({ 
      email: email.toLowerCase() 
    }).sort({ createdAt: -1 }).limit(10);

    res.json({
      success: true,
      data: {
        orders: orders.map(order => ({
          orderId: order._id,
          instagramUsername: order.instagramUsername,
          followersQuantity: order.followersQuantity,
          totalPrice: order.totalPrice,
          formattedPrice: mercadopagoService.formatPrice(order.totalPrice),
          paymentStatus: order.paymentStatus,
          deliveryStatus: order.deliveryStatus,
          progress: order.progress,
          createdAt: order.createdAt,
          completedAt: order.completedAt
        }))
      }
    });

  } catch (error) {
    console.error('Find Order Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to find orders'
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`
🚀 Instagram Followers Service Started
📡 Port: ${PORT}
🌍 Environment: ${process.env.NODE_ENV}
💰 Price per 1K followers: $${process.env.PRICE_PER_1000_FOLLOWERS} ARS
📱 Ready to process Instagram followers orders!
  `);
});

module.exports = app;
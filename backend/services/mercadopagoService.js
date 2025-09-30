const { MercadoPagoConfig, Preference, Payment } = require('mercadopago');

class MercadoPagoService {
  constructor() {
    this.client = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
    });
    
    this.preference = new Preference(this.client);
    this.payment = new Payment(this.client);
  }

  // Crear preferencia de pago para seguidores de Instagram
  async createPaymentPreference(orderData) {
    try {
      const { orderId, email, instagramUsername, followersQuantity, totalPrice } = orderData;

      const preferenceData = {
        items: [
          {
            id: `followers-${orderId}`,
            title: `${followersQuantity} Seguidores de Instagram para @${instagramUsername}`,
            description: `Seguidores reales para tu perfil de Instagram @${instagramUsername}. Entrega automática en 24-48 horas.`,
            quantity: 1,
            unit_price: totalPrice,
            currency_id: 'ARS',
            category_id: 'services'
          }
        ],
        payer: {
          email: email,
        },
        payment_methods: {
          excluded_payment_types: [],
          excluded_payment_methods: [],
          installments: 12,
        },
        back_urls: {
          success: `${process.env.FRONTEND_URL}/success?order=${orderId}`,
          failure: `${process.env.FRONTEND_URL}/failure?order=${orderId}`,
          pending: `${process.env.FRONTEND_URL}/pending?order=${orderId}`,
        },
        auto_return: 'approved',
        external_reference: orderId,
        notification_url: `${process.env.WEBHOOK_URL}`,
        statement_descriptor: 'Instagram Followers',
        expires: true,
        expiration_date_from: new Date().toISOString(),
        expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 horas
      };

      const preference = await this.preference.create({ body: preferenceData });

      return {
        id: preference.id,
        init_point: preference.init_point,
        sandbox_init_point: preference.sandbox_init_point
      };
    } catch (error) {
      console.error('MercadoPago Error:', error);
      throw new Error('Failed to create payment preference');
    }
  }

  // Obtener información de un pago
  async getPayment(paymentId) {
    try {
      const payment = await this.payment.get({ id: paymentId });
      return payment;
    } catch (error) {
      console.error('Get Payment Error:', error);
      throw new Error('Failed to get payment info');
    }
  }

  // Procesar webhook de MercadoPago
  async processWebhook(webhookData) {
    try {
      const { type, data } = webhookData;
      
      if (type === 'payment') {
        const payment = await this.getPayment(data.id);
        
        return {
          paymentId: payment.id,
          status: payment.status,
          externalReference: payment.external_reference,
          totalAmount: payment.transaction_amount,
          currency: payment.currency_id,
          payerEmail: payment.payer?.email,
          dateApproved: payment.date_approved,
          paymentMethodId: payment.payment_method_id,
          paymentTypeId: payment.payment_type_id
        };
      }
      
      return null;
    } catch (error) {
      console.error('Process Webhook Error:', error);
      throw new Error('Failed to process webhook');
    }
  }

  // Verificar si un pago está aprobado
  isPaymentApproved(paymentStatus) {
    return paymentStatus === 'approved';
  }

  // Obtener URL de pago según el entorno
  getPaymentUrl(preference) {
    return process.env.NODE_ENV === 'production' 
      ? preference.init_point 
      : preference.sandbox_init_point;
  }

  // Formatear precio para mostrar
  formatPrice(price) {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  }
}

module.exports = new MercadoPagoService();

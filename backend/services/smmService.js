const axios = require('axios');

class SMMService {
  constructor() {
    this.baseURL = process.env.SMM_API_URL;
    this.apiKey = process.env.SMM_API_KEY;
  }

  async makeRequest(data) {
    try {
      const response = await axios.post(this.baseURL, {
        key: this.apiKey,
        ...data
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000
      });

      return response.data;
    } catch (error) {
      console.error('SMM API Error:', error.response?.data || error.message);
      throw new Error('Error connecting to SMM service');
    }
  }

  // Obtener servicios de Instagram followers
  async getInstagramFollowerServices() {
    try {
      const response = await this.makeRequest({
        action: 'services'
      });

      // Filtrar solo servicios de followers de Instagram
      const instagramFollowers = response.filter(service => 
        service.category.toLowerCase().includes('instagram') &&
        service.name.toLowerCase().includes('followers') &&
        service.name.toLowerCase().includes('real') // Solo seguidores reales
      );

      return instagramFollowers;
    } catch (error) {
      throw new Error('Failed to get Instagram services');
    }
  }

  // Obtener el mejor servicio de followers (el más barato)
  async getBestFollowerService() {
    try {
      const services = await this.getInstagramFollowerServices();
      
      if (services.length === 0) {
        throw new Error('No Instagram follower services available');
      }

      // Ordenar por precio (rate) y tomar el más económico
      const bestService = services.sort((a, b) => parseFloat(a.rate) - parseFloat(b.rate))[0];
      
      return {
        id: bestService.service,
        name: bestService.name,
        rate: parseFloat(bestService.rate),
        min: parseInt(bestService.min),
        max: parseInt(bestService.max)
      };
    } catch (error) {
      throw new Error('Failed to get best service');
    }
  }

  // Crear orden de followers
  async createFollowersOrder(instagramUrl, quantity) {
    try {
      const service = await this.getBestFollowerService();
      
      // Validar cantidad
      if (quantity < service.min || quantity > service.max) {
        throw new Error(`Quantity must be between ${service.min} and ${service.max}`);
      }

      // Crear orden en SMM API
      const response = await this.makeRequest({
        action: 'add',
        service: service.id,
        link: instagramUrl,
        quantity: quantity
      });

      if (response.error) {
        throw new Error(response.error);
      }

      return {
        orderId: response.order.toString(),
        service: service
      };
    } catch (error) {
      throw new Error(`Failed to create SMM order: ${error.message}`);
    }
  }

  // Obtener estado de una orden
  async getOrderStatus(smmOrderId) {
    try {
      const response = await this.makeRequest({
        action: 'status',
        order: smmOrderId
      });

      if (response.error) {
        throw new Error(response.error);
      }

      return {
        charge: parseFloat(response.charge || 0),
        startCount: response.start_count || null,
        status: response.status || 'Pending',
        remains: response.remains || null,
        currency: response.currency || 'USD'
      };
    } catch (error) {
      throw new Error(`Failed to get order status: ${error.message}`);
    }
  }

  // Calcular precio en pesos argentinos
  calculatePrice(quantity) {
    const pricePerK = parseInt(process.env.PRICE_PER_1000_FOLLOWERS);
    return Math.ceil((quantity / 1000) * pricePerK);
  }

  // Validar URL de Instagram
  isValidInstagramUrl(url) {
    const instagramRegex = /^https?:\/\/(www\.)?instagram\.com\/([a-zA-Z0-9_.]+)\/?$/;
    return instagramRegex.test(url);
  }

  // Extraer username de URL de Instagram
  extractInstagramUsername(url) {
    const match = url.match(/instagram\.com\/([a-zA-Z0-9_.]+)/);
    return match ? match[1] : null;
  }
}

module.exports = new SMMService();
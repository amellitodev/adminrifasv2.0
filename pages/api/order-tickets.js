import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const { orderId } = req.query;
    
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'ID de orden requerido' });
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    console.log('Buscando tickets para orderId:', orderId);
    
    // Buscar tickets usando ObjectId
    let tickets = [];
    
    try {
      tickets = await db.collection('tickets')
        .find({ orderId: new ObjectId(orderId) })
        .toArray();
    } catch (e) {
      console.log('Error buscando con ObjectId, intentando con string:', e);
      // Si falla, intentar con string
      tickets = await db.collection('tickets')
        .find({ orderId: orderId })
        .toArray();
    }

    console.log(`Encontrados ${tickets.length} tickets para order ${orderId}`);
    
    return res.status(200).json({ 
      success: true, 
      tickets: tickets 
    });
  } catch (error) {
    console.error('Error fetching order tickets:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor' 
    });
  }
}
import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const { ticketId, orderId } = req.body;
    
    console.log('Datos recibidos para asignar ticket:', { ticketId, orderId });
    
    if (!ticketId || !orderId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ticketId y orderId son requeridos' 
      });
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    // Verificar que el ticket existe
    const ticket = await db.collection('tickets').findOne({ 
      _id: new ObjectId(ticketId) 
    });
    
    if (!ticket) {
      return res.status(404).json({ 
        success: false, 
        message: 'Ticket no encontrado' 
      });
    }

    console.log('Ticket encontrado:', ticket);

    // Verificar que la orden existe
    const order = await db.collection('orders').findOne({
      _id: new ObjectId(orderId)
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Actualizar el ticket con la orden
    const result = await db.collection('tickets').updateOne(
      { _id: new ObjectId(ticketId) },
      { 
        $set: { 
          orderId: new ObjectId(orderId), // ✅ Usar ObjectId para orderId
          assigned: true,
          assignedAt: new Date(),
          updatedAt: new Date()
        } 
      }
    );

    console.log('Resultado de la actualización:', result);

    if (result.modifiedCount === 0) {
      return res.status(500).json({ 
        success: false, 
        message: 'No se pudo actualizar el ticket' 
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Ticket asignado correctamente' 
    });

  } catch (error) {
    console.error('Error asignando ticket:', error);
    
    if (error.message.includes('ObjectId')) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID de ticket u orden inválido' 
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor: ' + error.message 
    });
  }
}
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
    
    console.log('Datos recibidos para remover ticket:', { ticketId, orderId });
    
    if (!ticketId || !orderId) {
      return res.status(400).json({ 
        success: false, 
        message: 'ticketId y orderId son requeridos' 
      });
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    // Remover la asignación usando ObjectId
    const result = await db.collection('tickets').updateOne(
      { 
        _id: new ObjectId(ticketId),
        orderId: new ObjectId(orderId)
      },
      { 
        $unset: { 
          orderId: "" 
        },
        $set: {
          assigned: false,
          assignedAt: null,
          updatedAt: new Date()
        }
      }
    );

    console.log('Resultado de remover ticket:', result);

    if (result.modifiedCount === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Ticket no encontrado o ya no está asignado a esta orden' 
      });
    }

    return res.status(200).json({ 
      success: true, 
      message: 'Ticket removido correctamente' 
    });

  } catch (error) {
    console.error('Error removiendo ticket:', error);
    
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
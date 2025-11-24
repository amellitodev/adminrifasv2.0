import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    console.log('Buscando tickets disponibles...');
    
    // Buscar tickets que NO están asignados a ninguna orden
    const tickets = await db.collection('tickets')
      .find({
        $or: [
          { orderId: { $exists: false } },
          { orderId: null },
          { orderId: "" },
          { assigned: false },
          { isAssigned: false },
          { status: "available" },
          { status: "disponible" }
        ]
      })
      .toArray();

    console.log(`Encontrados ${tickets.length} tickets disponibles`);
    
    return res.status(200).json({ 
      success: true, 
      tickets: tickets 
    });
  } catch (error) {
    console.error('Error fetching available tickets:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor' 
    });
  }
}
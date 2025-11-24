import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    // Crear 100 tickets iniciales
    const tickets = [];
    for (let i = 1; i <= 100; i++) {
      tickets.push({
        ticketNumber: i.toString().padStart(3, '0'),
        status: 'available',
        assigned: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // Insertar tickets
    const result = await db.collection('tickets').insertMany(tickets);
    
    console.log(`Creados ${result.insertedCount} tickets`);

    return res.status(200).json({ 
      success: true, 
      message: `Creados ${result.insertedCount} tickets correctamente`,
      tickets: tickets
    });

  } catch (error) {
    console.error('Error inicializando tickets:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor' 
    });
  }
}
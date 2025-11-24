import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ message: 'Método no permitido' });
  }

  const { id } = req.body;

  // Validar que el ID existe
  if (!id) {
    return res.status(400).json({ message: 'ID de orden es requerido' });
  }

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);

    // Verificar que la orden existe antes de eliminar
    const order = await db.collection('orders').findOne({ 
      _id: new ObjectId(id) 
    });

    if (!order) {
      return res.status(404).json({ message: 'Orden no encontrada' });
    }

    // Eliminar orden
    const deleteOrderResult = await db.collection('orders').deleteOne({ 
      _id: new ObjectId(id) 
    });
    
    // Eliminar tickets asociados
    const deleteTicketsResult = await db.collection('tickets').deleteMany({ 
      orderId: new ObjectId(id) 
    });

    console.log(`✅ Orden ${id} eliminada. Tickets eliminados: ${deleteTicketsResult.deletedCount}`);

    res.json({ 
      success: true, 
      message: `Orden y ${deleteTicketsResult.deletedCount} tickets eliminados` 
    });
  } catch (error) {
    console.error('Error eliminando orden:', error);
    res.status(500).json({ 
      error: 'Error interno del servidor',
      message: error.message 
    });
  }
}
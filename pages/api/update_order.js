import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ success: false, message: 'Método no permitido' });
  }

  try {
    const { id, ...updateData } = req.body;
    
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID de orden requerido' });
    }

    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    // Obtener la orden actual para comparar
    const currentOrder = await db.collection('orders').findOne({ 
      _id: new ObjectId(id) 
    });
    
    if (!currentOrder) {
      return res.status(404).json({ success: false, message: 'Orden no encontrada' });
    }

    // Verificar si se está cambiando la cantidad de tickets
    const currentTicketCount = parseInt(currentOrder.ticketCount) || 0;
    const newTicketCount = parseInt(updateData.ticketCount) || 0;
    
    console.log(`Cambio de tickets: ${currentTicketCount} -> ${newTicketCount}`);
    
    // Si se reducen los tickets, verificar que no sea menor a los ya asignados
    if (newTicketCount < currentTicketCount) {
      const assignedTickets = await db.collection('tickets')
        .find({ orderId: id })
        .toArray();
      
      if (assignedTickets.length > newTicketCount) {
        return res.status(400).json({ 
          success: false, 
          message: `No puedes reducir a ${newTicketCount} tickets porque ya hay ${assignedTickets.length} tickets asignados. Primero remueve algunos tickets.` 
        });
      }
    }

    // Actualizar la orden
    const result = await db.collection('orders').updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: {
          ...updateData,
          updatedAt: new Date()
        } 
      }
    );

    if (result.modifiedCount === 0) {
      return res.status(500).json({ 
        success: false, 
        message: 'No se pudo actualizar la orden' 
      });
    }

    // Obtener la orden actualizada
    const updatedOrder = await db.collection('orders').findOne({ 
      _id: new ObjectId(id) 
    });

    return res.status(200).json({ 
      success: true, 
      message: 'Orden actualizada correctamente',
      data: updatedOrder
    });

  } catch (error) {
    console.error('Error updating order:', error);
    
    if (error.message.includes('ObjectId')) {
      return res.status(400).json({ 
        success: false, 
        message: 'ID de orden inválido' 
      });
    }
    
    return res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor: ' + error.message 
    });
  }
}
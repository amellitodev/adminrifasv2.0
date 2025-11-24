// pages/api/tickets.js
import clientPromise from '../../lib/mongodb';
import { ObjectId } from 'mongodb';

export default async function handler(req, res) {
  const client = await clientPromise;
  const db = client.db(process.env.MONGODB_DB);

  if (req.method === 'GET') {
    try {
      const { orderId, available } = req.query;

      let query = {};
      
      if (orderId) {
        // Tickets de una orden específica
        query.orderId = new ObjectId(orderId);
      } else if (available === 'true') {
        // Tickets disponibles (sin asignar)
        query.$or = [
          { orderId: { $exists: false } },
          { orderId: null }
        ];
      }

      const tickets = await db.collection('tickets')
        .find(query)
        .sort({ ticketNumber: 1 })
        .toArray();

      res.json({ 
        success: true, 
        tickets: tickets.map(ticket => ({
          ...ticket,
          _id: ticket._id.toString()
        }))
      });

    } catch (error) {
      console.error('Error fetching tickets:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor' 
      });
    }
  } else if (req.method === 'POST') {
    try {
      const { action, orderId, ticketId } = req.body;

      if (action === 'assign' && orderId && ticketId) {
        // Asignar ticket a orden
        const order = await db.collection('orders').findOne({ 
          _id: new ObjectId(orderId) 
        });

        if (!order) {
          return res.status(404).json({ message: 'Orden no encontrada' });
        }

        // Actualizar el ticket
        const ticketResult = await db.collection('tickets').updateOne(
          { _id: new ObjectId(ticketId) },
          { 
            $set: { 
              orderId: new ObjectId(orderId),
              assignedAt: new Date(),
              buyerName: order.buyerName,
              buyerEmail: order.buyerEmail,
              updatedAt: new Date()
            }
          }
        );

        if (ticketResult.modifiedCount === 0) {
          return res.status(400).json({ message: 'Ticket no encontrado o ya asignado' });
        }

        // Actualizar la orden
        const currentTickets = await db.collection('tickets')
          .find({ orderId: new ObjectId(orderId) })
          .toArray();

        await db.collection('orders').updateOne(
          { _id: new ObjectId(orderId) },
          { 
            $set: { 
              ticketCount: currentTickets.length,
              ticketsAssigned: currentTickets.map(t => t._id.toString()),
              updatedAt: new Date()
            }
          }
        );

        res.json({ 
          success: true, 
          message: 'Ticket asignado correctamente',
          ticketCount: currentTickets.length
        });

      } else if (action === 'remove' && orderId && ticketId) {
        // Remover ticket de orden
        const ticketResult = await db.collection('tickets').updateOne(
          { _id: new ObjectId(ticketId) },
          { 
            $unset: { 
              orderId: "",
              assignedAt: "",
              buyerName: "",
              buyerEmail: ""
            },
            $set: {
              updatedAt: new Date()
            }
          }
        );

        if (ticketResult.modifiedCount === 0) {
          return res.status(400).json({ message: 'Ticket no encontrado' });
        }

        // Actualizar la orden
        const currentTickets = await db.collection('tickets')
          .find({ orderId: new ObjectId(orderId) })
          .toArray();

        await db.collection('orders').updateOne(
          { _id: new ObjectId(orderId) },
          { 
            $set: { 
              ticketCount: currentTickets.length,
              ticketsAssigned: currentTickets.map(t => t._id.toString()),
              updatedAt: new Date()
            }
          }
        );

        res.json({ 
          success: true, 
          message: 'Ticket removido correctamente',
          ticketCount: currentTickets.length
        });

      } else {
        res.status(400).json({ message: 'Parámetros inválidos' });
      }

    } catch (error) {
      console.error('Error managing tickets:', error);
      res.status(500).json({ 
        success: false,
        error: 'Error interno del servidor' 
      });
    }
  } else {
    res.status(405).json({ message: 'Método no permitido' });
  }
}
import { useState } from 'react';
import { useRouter } from 'next/router';
import clientPromise from '../lib/mongodb';
import { ObjectId } from 'mongodb';

export default function EditOrder({ order }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    status: order?.status || '',
    customerEmail: order?.customerEmail || '',
    total: order?.total || 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/update-order', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: order._id,
          ...formData
        }),
      });

      if (response.ok) {
        alert('✅ Orden actualizada correctamente');
        router.push('/');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('❌ Error al actualizar la orden');
    }
  };

  if (!order) {
    return (
      <div className="container">
        <div className="error-message">
          <h2>Orden no encontrada</h2>
          <a href="/" className="btn btn-back">← Volver al panel</a>
        </div>
        
        <style jsx>{`
          .container { max-width: 600px; margin: 50px auto; padding: 20px; }
          .error-message { text-align: center; padding: 40px; }
          .btn-back { 
            display: inline-block; 
            padding: 10px 20px; 
            background: #3498db; 
            color: white; 
            text-decoration: none; 
            border-radius: 4px; 
            margin-top: 20px;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Editar Orden #{order._id.toString().substring(0, 8)}</h1>
      
      <form onSubmit={handleSubmit} className="edit-form">
        <div className="form-group">
          <label>Estado:</label>
          <select 
            name="status" 
            value={formData.status}
            onChange={(e) => setFormData({...formData, status: e.target.value})}
            required
          >
            <option value="pending">Pendiente</option>
            <option value="approved">Aprobado</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>

        <div className="form-group">
          <label>Email del Cliente:</label>
          <input 
            type="email" 
            name="customerEmail" 
            value={formData.customerEmail}
            onChange={(e) => setFormData({...formData, customerEmail: e.target.value})}
            required 
          />
        </div>

        <div className="form-group">
          <label>Total:</label>
          <input 
            type="number" 
            step="0.01" 
            name="total" 
            value={formData.total}
            onChange={(e) => setFormData({...formData, total: parseFloat(e.target.value)})}
            required 
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-save">💾 Guardar Cambios</button>
          <a href="/" className="btn btn-cancel">❌ Cancelar</a>
        </div>
      </form>

      <style jsx>{`
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px;
          font-family: Arial, sans-serif;
        }
        h1 {
          text-align: center;
          color: #2c3e50;
          margin-bottom: 30px;
        }
        .edit-form { 
          background: white; 
          padding: 30px; 
          border-radius: 8px; 
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .form-group { 
          margin-bottom: 20px; 
        }
        .form-group label { 
          display: block; 
          margin-bottom: 5px; 
          font-weight: bold;
          color: #333;
        }
        .form-group input, .form-group select { 
          width: 100%; 
          padding: 10px; 
          border: 1px solid #ddd; 
          border-radius: 4px; 
          font-size: 16px;
        }
        .form-group input:focus, .form-group select:focus {
          border-color: #3498db;
          outline: none;
          box-shadow: 0 0 5px rgba(52, 152, 219, 0.3);
        }
        .form-actions { 
          display: flex; 
          gap: 10px; 
          justify-content: center;
          margin-top: 30px;
        }
        .btn { 
          padding: 12px 24px; 
          border: none; 
          border-radius: 4px; 
          cursor: pointer; 
          text-decoration: none; 
          font-size: 16px;
          transition: all 0.3s;
        }
        .btn-save { 
          background: #27ae60; 
          color: white; 
        }
        .btn-save:hover { 
          background: #229954;
          transform: translateY(-2px);
        }
        .btn-cancel { 
          background: #95a5a6; 
          color: white; 
        }
        .btn-cancel:hover { 
          background: #7f8c8d;
          transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.query;

  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    const order = await db.collection('orders').findOne({ 
      _id: new ObjectId(id) 
    });

    if (!order) {
      return {
        notFound: true
      };
    }

    return {
      props: {
        order: JSON.parse(JSON.stringify(order))
      }
    };
  } catch (error) {
    console.error('Error fetching order:', error);
    return {
      props: {
        order: null
      }
    };
  }
}
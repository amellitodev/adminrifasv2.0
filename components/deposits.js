import * as React from 'react';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

function Title(props) {
  return (
    <h2 style={{ marginBottom: '16px', color: '#1976d2' }}>
      {props.children}
    </h2>
  );
}

function preventDefault(event) {
  event.preventDefault();
}

export default function Deposits({ stats }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: 'VES'
    }).format(amount || 0);
  };

  return (
    <React.Fragment>
      <Title>Resumen Total</Title>
      <Typography component="p" variant="h4">
        {formatCurrency(stats.totalAmount)}
      </Typography>
      <Typography color="text.secondary" sx={{ flex: 1 }}>
        {new Date().toLocaleDateString('es-ES', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </Typography>
      <div>
        <Typography component="div" variant="body2" sx={{ mt: 1 }}>
          • {stats.total} órdenes totales
        </Typography>
        <Typography component="div" variant="body2">
          • {stats.completed} completadas
        </Typography>
        <Typography component="div" variant="body2">
          • {stats.pending} pendientes
        </Typography>
        <Typography component="div" variant="body2">
          • {stats.totalTickets} tickets vendidos
        </Typography>
      </div>
    </React.Fragment>
  );
}
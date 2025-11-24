import * as React from 'react';

function Title(props) {
  return (
    <h2 style={{ marginBottom: '16px', color: '#1976d2' }}>
      {props.children}
    </h2>
  );
}

export default function Chart() {
  return (
    <React.Fragment>
      <Title>Ventas del Mes</Title>
      <div style={{ 
        height: '200px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        backgroundColor: '#f5f5f5',
        borderRadius: '4px'
      }}>
        <p style={{ color: '#666' }}>Gráfico de ventas - Integrar con biblioteca de gráficos</p>
      </div>
    </React.Fragment>
  );
}
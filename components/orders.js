import * as React from 'react';
import { useState } from 'react';
import Link from '@mui/material/Link';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { 
  Chip, 
  IconButton, 
  Tooltip, 
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  LinearProgress,
  Grid,
  Card,
  CardContent,
  Typography,
  Badge
} from '@mui/material';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  ConfirmationNumber as TicketIcon,
  Add as AddIcon,
  Remove as RemoveIcon
} from '@mui/icons-material';

function Title(props) {
  return (
    <Typography component="h2" variant="h6" color="primary" gutterBottom>
      {props.children}
    </Typography>
  );
}

export default function Orders({ orders, setOrders, loading, refreshData }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);
  const [availableTickets, setAvailableTickets] = useState([]);
  const [orderTickets, setOrderTickets] = useState([]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const formatCurrency = (amount, currency = 'VES') => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: 'success',
      pending: 'warning',
      cancelled: 'error',
      approved: 'info',
    };
    return colors[status] || 'default';
  };

  // Cargar tickets para una orden
  const loadOrderTickets = async (orderId) => {
    try {
      const response = await fetch(`/api/tickets?orderId=${orderId}`);
      const result = await response.json();
      if (result.success) {
        setOrderTickets(result.tickets);
      }
    } catch (error) {
      console.error('Error loading order tickets:', error);
    }
  };

  // Cargar tickets disponibles
  const loadAvailableTickets = async () => {
    try {
      const response = await fetch('/api/tickets?available=true');
      const result = await response.json();
      if (result.success) {
        setAvailableTickets(result.tickets);
      }
    } catch (error) {
      console.error('Error loading available tickets:', error);
    }
  };

  const openTicketManager = async (order) => {
    setSelectedOrder(order);
    setTicketDialogOpen(true);
    await loadOrderTickets(order._id);
    await loadAvailableTickets();
  };

  const assignTicketToOrder = async (ticketId) => {
    try {
      const response = await fetch('/api/update_order', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedOrder._id,
          action: 'assign_ticket',
          ticketId: ticketId
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Recargar tickets
        await loadOrderTickets(selectedOrder._id);
        await loadAvailableTickets();
        refreshData(); // Actualizar la lista de órdenes
        showSnackbar('Ticket asignado correctamente', 'success');
      } else {
        showSnackbar(result.message || 'Error al asignar ticket', 'error');
      }
    } catch (error) {
      console.error('Error assigning ticket:', error);
      showSnackbar('Error de conexión', 'error');
    }
  };

  const removeTicketFromOrder = async (ticketId) => {
    try {
      const response = await fetch('/api/update_order', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedOrder._id,
          action: 'remove_ticket',
          ticketId: ticketId
        }),
      });

      const result = await response.json();

      if (response.ok) {
        // Recargar tickets
        await loadOrderTickets(selectedOrder._id);
        await loadAvailableTickets();
        refreshData(); // Actualizar la lista de órdenes
        showSnackbar('Ticket removido correctamente', 'success');
      } else {
        showSnackbar(result.message || 'Error al remover ticket', 'error');
      }
    } catch (error) {
      console.error('Error removing ticket:', error);
      showSnackbar('Error de conexión', 'error');
    }
  };

  const deleteOrder = async (orderId) => {
    if (window.confirm('¿Estás seguro de eliminar esta orden?')) {
      try {
        const response = await fetch('/api/delete-order', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: orderId }),
        });

        if (response.ok) {
          setOrders(orders.filter(order => order._id !== orderId));
          showSnackbar('Orden eliminada correctamente', 'success');
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        showSnackbar('Error al eliminar la orden', 'error');
      }
    }
  };

  const openEditDialog = (order) => {
    setSelectedOrder(order);
    setEditDialogOpen(true);
  };

  const handleUpdateOrder = async (formData) => {
    try {
      const updateData = {
        buyerName: formData.get('buyerName'),
        buyerEmail: formData.get('buyerEmail'),
        buyerPhone: formData.get('buyerPhone'),
        buyerId: formData.get('buyerId'),
        amount: formData.get('amount'),
        currency: formData.get('currency'),
        bank: formData.get('bank'),
        paymentReference: formData.get('paymentReference'),
        ticketCount: formData.get('ticketCount'),
        status: formData.get('status'),
      };

      const response = await fetch('/api/update_order', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedOrder._id,
          ...updateData
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setOrders(orders.map(order => 
          order._id === selectedOrder._id ? { ...order, ...result.data } : order
        ));
        setEditDialogOpen(false);
        showSnackbar('Orden actualizada correctamente', 'success');
      } else {
        showSnackbar(result.message || 'Error al actualizar', 'error');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      showSnackbar('Error de conexión', 'error');
    }
  };

  const showSnackbar = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  return (
    <React.Fragment>
      <Title>Órdenes Recientes</Title>
      {loading && <LinearProgress />}
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Fecha</TableCell>
            <TableCell>Comprador</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Monto</TableCell>
            <TableCell>Tickets</TableCell>
            <TableCell>Estado</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell>{formatDate(order.createdAt)}</TableCell>
              <TableCell>
                <Box>
                  <div>{order.buyerName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'gray' }}>
                    {order.buyerId && `ID: ${order.buyerId}`}
                  </div>
                </Box>
              </TableCell>
              <TableCell>{order.buyerEmail}</TableCell>
              <TableCell>{formatCurrency(order.amount, order.currency)}</TableCell>
              <TableCell>
                <Tooltip title={`${order.ticketCount || 0} tickets - Click para gestionar`}>
                  <Chip
                    icon={<TicketIcon />}
                    label={order.ticketCount || 0}
                    size="small"
                    variant="outlined"
                    clickable
                    onClick={() => openTicketManager(order)}
                    color={
                      (order.ticketCount || 0) !== (Array.isArray(order.ticketsAssigned) ? order.ticketsAssigned.length : 0) 
                        ? "warning" 
                        : "default"
                    }
                  />
                </Tooltip>
              </TableCell>
              <TableCell>
                <Chip 
                  label={order.status} 
                  color={getStatusColor(order.status)}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Gestionar tickets">
                  <IconButton
                    size="small"
                    onClick={() => openTicketManager(order)}
                    color="secondary"
                  >
                    <TicketIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Editar orden">
                  <IconButton
                    size="small"
                    onClick={() => openEditDialog(order)}
                    color="primary"
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Eliminar orden">
                  <IconButton
                    size="small"
                    onClick={() => deleteOrder(order._id)}
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Link color="primary" href="#" onClick={refreshData} sx={{ mt: 3, display: 'block' }}>
        Ver más órdenes
      </Link>

      {/* Dialog de Gestión de Tickets */}
      <Dialog
        open={ticketDialogOpen}
        onClose={() => setTicketDialogOpen(false)}
        maxWidth="lg"
        fullWidth
        maxHeight="80vh"
      >
        <DialogTitle>
          🎫 Gestión de Tickets - {selectedOrder?.buyerName}
        </DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {/* Tickets de la Orden */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      📋 Tickets Asignados ({orderTickets.length})
                    </Typography>
                    <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                      {orderTickets.map((ticket) => (
                        <Card key={ticket._id} variant="outlined" sx={{ mb: 1, p: 1 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                Ticket #{ticket.ticketNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ID: {ticket._id.substring(18, 24)}
                              </Typography>
                            </Box>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => removeTicketFromOrder(ticket._id)}
                            >
                              <RemoveIcon />
                            </IconButton>
                          </Box>
                        </Card>
                      ))}
                      {orderTickets.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                          No hay tickets asignados
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Tickets Disponibles */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      ✅ Tickets Disponibles ({availableTickets.length})
                    </Typography>
                    <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
                      {availableTickets.map((ticket) => (
                        <Card 
                          key={ticket._id} 
                          variant="outlined" 
                          sx={{ 
                            mb: 1, 
                            p: 1,
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: 'action.hover'
                            }
                          }}
                          onClick={() => assignTicketToOrder(ticket._id)}
                        >
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                              <Typography variant="body2" fontWeight="bold">
                                Ticket #{ticket.ticketNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ID: {ticket._id.substring(18, 24)}
                              </Typography>
                            </Box>
                            <IconButton size="small" color="primary">
                              <AddIcon />
                            </IconButton>
                          </Box>
                        </Card>
                      ))}
                      {availableTickets.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                          No hay tickets disponibles
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Resumen */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      📊 Resumen
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          <strong>Tickets asignados:</strong> {orderTickets.length}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Tickets comprados:</strong> {selectedOrder.ticketCount || 0}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography variant="body2">
                          <strong>Monto por ticket:</strong> {formatCurrency((selectedOrder.amount || 0) / (selectedOrder.ticketCount || 1))}
                        </Typography>
                        <Typography variant="body2">
                          <strong>Monto total:</strong> {formatCurrency(selectedOrder.amount)}
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTicketDialogOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog de Edición (mantener el mismo código anterior) */}
      <Dialog
        open={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          Editar Orden
        </DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box component="form" id="edit-form" sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Nombre del Comprador"
                    name="buyerName"
                    defaultValue={selectedOrder.buyerName}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Email"
                    name="buyerEmail"
                    type="email"
                    defaultValue={selectedOrder.buyerEmail}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Teléfono"
                    name="buyerPhone"
                    defaultValue={selectedOrder.buyerPhone}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="ID del Comprador"
                    name="buyerId"
                    defaultValue={selectedOrder.buyerId}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Moneda</InputLabel>
                    <Select
                      label="Moneda"
                      name="currency"
                      defaultValue={selectedOrder.currency || 'VES'}
                    >
                      <MenuItem value="VES">VES</MenuItem>
                      <MenuItem value="USD">USD</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Monto"
                    name="amount"
                    type="number"
                    defaultValue={selectedOrder.amount}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Banco"
                    name="bank"
                    defaultValue={selectedOrder.bank}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Referencia de Pago"
                    name="paymentReference"
                    defaultValue={selectedOrder.paymentReference}
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Tickets Comprados"
                    name="ticketCount"
                    type="number"
                    defaultValue={selectedOrder.ticketCount}
                    required
                    margin="normal"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Estado</InputLabel>
                    <Select
                      label="Estado"
                      name="status"
                      defaultValue={selectedOrder.status}
                    >
                      <MenuItem value="pending">Pendiente</MenuItem>
                      <MenuItem value="completed">Completado</MenuItem>
                      <MenuItem value="cancelled">Cancelado</MenuItem>
                      <MenuItem value="approved">Aprobado</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancelar</Button>
          <Button
            type="submit"
            form="edit-form"
            variant="contained"
            onClick={(e) => {
              e.preventDefault();
              const formData = new FormData(document.getElementById('edit-form'));
              handleUpdateOrder(formData);
            }}
          >
            Guardar Cambios
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </React.Fragment>
  );
}
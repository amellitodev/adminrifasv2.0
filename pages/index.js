// pages/index.js - MATERIAL KIT REACT STYLE
import { useState, useEffect } from 'react';
import Head from 'next/head';
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TablePagination,
  Chip,
  Button,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Typography,
  Container,
  Alert,
  IconButton,
  Tooltip,
  CardContent,
  Avatar,
  Stack,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Badge
} from '@mui/material';
import {
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  ConfirmationNumber as TicketIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Cancel as CancelIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Remove as RemoveIcon
} from '@mui/icons-material';
import clientPromise from '../lib/mongodb';

export default function Dashboard({ orders: initialOrders }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filteredOrders, setFilteredOrders] = useState(initialOrders);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ open: false, message: '', severity: 'success' });
  const [orderTickets, setOrderTickets] = useState(() => []);
  const [availableTickets, setAvailableTickets] = useState(() => []);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [ticketDialogOpen, setTicketDialogOpen] = useState(false);

  // Estadísticas
  const stats = {
    total: orders.length,
    completed: orders.filter(order => ['completed', 'complete'].includes(order.status)).length,
    pending: orders.filter(order => order.status === 'pending').length,
    totalAmount: orders.reduce((sum, order) => sum + (parseFloat(order.amount) || 0), 0),
    totalTickets: orders.reduce((sum, order) => sum + (parseInt(order.ticketCount) || 0), 0),
  };

  // Filtros y búsqueda
  useEffect(() => {
    let filtered = orders;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(order =>
        order._id?.toString().toLowerCase().includes(term) ||
        order.buyerName?.toLowerCase().includes(term) ||
        order.buyerId?.toString().toLowerCase().includes(term) ||
        order.buyerEmail?.toLowerCase().includes(term) ||
        order.paymentReference?.toLowerCase().includes(term)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => {
        if (statusFilter === 'completed') {
          return ['completed', 'complete'].includes(order.status);
        }
        return order.status === statusFilter;
      });
    }
    
    setFilteredOrders(filtered);
    setPage(0);
  }, [orders, searchTerm, statusFilter]);

  // Funciones de formato
  const formatCurrency = (amount, currency = 'VES') => {
    return new Intl.NumberFormat('es-VE', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  };

  const formatDate = (date) => {
    if (!date) return 'Fecha no disponible';
    try {
      return new Date(date).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Fecha inválida';
    }
  };

const getShortId = (id) => {
  if (!id) return 'N/A';
  
  // Si es un ObjectId, tomar los últimos 6 caracteres
  if (typeof id === 'string' && id.length === 24) {
    return id.substring(18, 24);
  }
  
  // Si es un string normal, tomar los primeros 6 caracteres
  return id.toString().substring(0, 6);
};

// Función para mostrar el ORDER ID completo en tooltip
const OrderIdTooltip = ({ id }) => {
  return (
    <Tooltip title={`ORDER ID: ${id}`}>
      <Typography variant="body2" color="text.secondary" fontFamily="monospace">
         #{getShortId(order._id)}
      </Typography>
    </Tooltip>
  );
};

  const getStatusIcon = (status) => {
    const icons = {
      completed: <CheckCircleIcon color="success" />,
      complete: <CheckCircleIcon color="success" />,
      pending: <PendingIcon color="warning" />,
      cancelled: <CancelIcon color="error" />,
      approved: <CheckCircleIcon color="info" />,
    };
    return icons[status] || <PendingIcon />;
  };

  const getStatusColor = (status) => {
    const colors = {
      completed: 'success',
      complete: 'success',
      pending: 'warning',
      cancelled: 'error',
      approved: 'info',
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status) => {
    const labels = {
      completed: 'Completado',
      complete: 'Completado',
      pending: 'Pendiente',
      cancelled: 'Cancelado',
      approved: 'Aprobado',
    };
    return labels[status] || status;
  };
// ✅ AGREGAR ESTA FUNCIÓN PARA MOSTRAR ORDER ID
const OrderIdWithTooltip = ({ id }) => {
  if (!id) return <Typography variant="body2" color="text.secondary">N/A</Typography>;
  
  const shortId = getShortId(id);
  
  return (
    <Tooltip 
      title={
        <Box>
          <Typography variant="body2" fontWeight="bold">
            ORDER ID Completo:
          </Typography>
          <Typography variant="caption" fontFamily="monospace">
            {id}
          </Typography>
          <Typography variant="caption" display="block" sx={{ mt: 0.5 }}>
            📋 Haz clic para copiar
          </Typography>
        </Box>
      } 
      arrow
      placement="top"
    >
      <Typography 
        variant="body2" 
        color="text.secondary" 
        fontFamily="monospace"
        sx={{ 
          cursor: 'pointer',
          '&:hover': { 
            backgroundColor: 'action.hover',
            borderRadius: 1,
            px: 0.5
          }
        }}
        onClick={() => {
          navigator.clipboard.writeText(id);
          // Opcional: puedes agregar una alerta de confirmación
          showAlert('ORDER ID copiado al portapapeles', 'info');
        }}
      >
        #{shortId}
      </Typography>
    </Tooltip>
  );
};
  // Funciones de órdenes
  const deleteOrder = async (orderId) => {
    if (window.confirm('¿Estás seguro de eliminar esta orden?')) {
      setLoading(true);
      try {
        const response = await fetch('/api/delete-order', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: orderId }),
        });

        if (response.ok) {
          setOrders(orders.filter(order => order._id !== orderId));
          showAlert('Orden eliminada correctamente', 'success');
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        showAlert('Error al eliminar la orden', 'error');
      } finally {
        setLoading(false);
      }
    }
  };

  const openEditDialog = (order) => {
    setSelectedOrder(order);
    setEditDialogOpen(true);
  };

  const handleUpdateOrder = async (event) => {
    event.preventDefault();
    setLoading(true);
    
    try {
      const formData = new FormData(event.target);
      const updateData = {
        buyerName: formData.get('buyerName') || 'Sin nombre',
        buyerEmail: formData.get('buyerEmail') || 'Sin email',
        buyerPhone: formData.get('buyerPhone') || 'Sin teléfono',
        buyerId: formData.get('buyerId') || 'Sin ID',
        amount: parseFloat(formData.get('amount')) || 0,
        currency: formData.get('currency') || 'VES',
        bank: formData.get('bank') || 'Sin banco',
        paymentReference: formData.get('paymentReference') || 'Sin referencia',
        ticketCount: parseInt(formData.get('ticketCount')) || 0,
        status: formData.get('status') || 'pending',
      };

      console.log('Actualizando orden:', updateData);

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
        showAlert('Orden actualizada correctamente', 'success');
        
        // ✅ ACTUALIZAR TICKETS SI SE MODIFICÓ LA CANTIDAD
        if (ticketDialogOpen) {
          const newTicketCount = parseInt(updateData.ticketCount);
          const currentAssignedTickets = orderTickets.length;
          
          console.log(`Nuevos tickets: ${newTicketCount}, Actuales asignados: ${currentAssignedTickets}`);
          
          // Si se aumentaron los tickets, cargar más disponibles
          if (newTicketCount > currentAssignedTickets) {
            await loadAvailableTickets();
          }
          
          await loadOrderTickets(selectedOrder._id);
        }
      } else {
        showAlert(result.message || 'Error al actualizar', 'error');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      showAlert('Error de conexión', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, severity) => {
    setAlert({ open: true, message, severity });
    setTimeout(() => setAlert({ ...alert, open: false }), 5000);
  };

  const refreshData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders');
      const result = await response.json();
      if (result.success) {
        setOrders(result.orders);
        showAlert('Datos actualizados', 'info');
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
      showAlert('Error al actualizar datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIONES PARA TICKETS

  // Función para abrir el diálogo de tickets
  const openTicketDialog = async (order) => {
    setSelectedOrder(order);
    setTicketDialogOpen(true);
    setTicketsLoading(true);
    
    // Cargar tickets al abrir el diálogo
    await loadOrderTickets(order._id);
    await loadAvailableTickets();
    
    setTicketsLoading(false);
  };

  // Cargar tickets de la orden
  const loadOrderTickets = async (orderId) => {
    try {
      console.log('Cargando tickets para orden:', orderId);
      const response = await fetch(`/api/order-tickets?orderId=${orderId}`);
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Resultado de order-tickets:', result);
      
      if (result.success) {
        setOrderTickets(result.tickets || []);
      } else {
        showAlert(result.message || 'Error al cargar tickets', 'error');
      }
    } catch (error) {
      console.error('Error loading order tickets:', error);
      showAlert('Error al cargar tickets de la orden', 'error');
      setOrderTickets([]); // Asegurar que siempre sea un array
    }
  };

  // Cargar tickets disponibles
  const loadAvailableTickets = async () => {
    try {
      console.log('Cargando tickets disponibles...');
      const response = await fetch('/api/available-tickets');
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const result = await response.json();
      console.log('Resultado de available-tickets:', result);
      
      if (result.success) {
        setAvailableTickets(result.tickets || []);
      } else {
        showAlert(result.message || 'Error al cargar tickets disponibles', 'error');
      }
    } catch (error) {
      console.error('Error loading available tickets:', error);
      showAlert('Error al cargar tickets disponibles', 'error');
      setAvailableTickets([]); // Asegurar que siempre sea un array
    }
  };

  // Remover ticket de la orden
  const removeTicket = async (ticketId) => {
    setTicketsLoading(true);
    try {
      const response = await fetch('/api/remove-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          orderId: selectedOrder._id
        }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        await loadOrderTickets(selectedOrder._id);
        await loadAvailableTickets();
        showAlert('Ticket removido correctamente', 'success');
      } else {
        showAlert(result.message || 'Error al remover ticket', 'error');
      }
    } catch (error) {
      console.error('Error removing ticket:', error);
      showAlert('Error de conexión al remover ticket', 'error');
    } finally {
      setTicketsLoading(false);
    }
  };

  // Verificar si se puede asignar más tickets
  const canAssignMoreTickets = () => {
    const ticketsComprados = selectedOrder?.ticketCount || 0;
    const ticketsAsignados = orderTickets?.length || 0;
    return ticketsAsignados < ticketsComprados;
  };

  // Función assignTicket con validación
  const assignTicket = async (ticketId) => {
    if (!canAssignMoreTickets()) {
      showAlert(`No puedes asignar más tickets. Límite: ${selectedOrder.ticketCount} tickets comprados`, 'warning');
      return;
    }
    
    setTicketsLoading(true);
    try {
      console.log('Asignando ticket:', ticketId, 'a orden:', selectedOrder._id);
      
      const response = await fetch('/api/assign-ticket', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          ticketId: ticketId,
          orderId: selectedOrder._id
        }),
      });
      
      console.log('Response status:', response.status);
      
      // Verificar si la respuesta es JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('Respuesta no JSON:', text);
        throw new Error('El servidor respondió con HTML en lugar de JSON');
      }
      
      const result = await response.json();
      console.log('Resultado de asignar ticket:', result);
      
      if (!response.ok) {
        throw new Error(result.message || `Error ${response.status}`);
      }
      
      if (result.success) {
        await loadOrderTickets(selectedOrder._id);
        await loadAvailableTickets();
        showAlert('Ticket asignado correctamente', 'success');
      } else {
        showAlert(result.message || 'Error al asignar ticket', 'error');
      }
    } catch (error) {
      console.error('Error assigning ticket:', error);
      showAlert('Error al asignar ticket: ' + error.message, 'error');
    } finally {
      setTicketsLoading(false);
    }
  };

  // Paginación
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedOrders = filteredOrders.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <>
      <Head>
        <title>Panel de Administración - Rifas</title>
        <meta name="description" content="Sistema de administración de rifas" />
      </Head>

      <Box sx={{ backgroundColor: 'background.default', minHeight: '100vh' }}>
        {/* Alert */}
        {alert.open && (
          <Alert 
            severity={alert.severity} 
            sx={{ 
              position: 'fixed', 
              top: 16, 
              right: 16, 
              zIndex: 9999,
              minWidth: 300 
            }}
            onClose={() => setAlert({ ...alert, open: false })}
          >
            {alert.message}
          </Alert>
        )}

        <Container maxWidth="xl" sx={{ py: 4 }}>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
              🎯 Panel de Administración - Rifas
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Gestión completa de órdenes y tickets
            </Typography>
          </Box>

          {/* Estadísticas */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.total}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Total Órdenes
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                    <PersonIcon />
                  </Avatar>
                </Box>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3, background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', color: 'white' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.completed}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Completadas
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                    <CheckCircleIcon />
                  </Avatar>
                </Box>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.pending}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Pendientes
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                    <PendingIcon />
                  </Avatar>
                </Box>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Card sx={{ p: 3, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" fontWeight="bold">
                      {formatCurrency(stats.totalAmount)}
                    </Typography>
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      Ingresos Totales
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
                    <MoneyIcon />
                  </Avatar>
                </Box>
              </Card>
            </Grid>
          </Grid>

          {/* Filtros y Búsqueda */}
          <Card sx={{ mb: 3, p: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  placeholder="Buscar por ID Order, Nombre, ID Cliente, Email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                  variant="outlined"
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth size="small">
                  <InputLabel>Estado</InputLabel>
                  <Select
                    value={statusFilter}
                    label="Estado"
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="all">Todos los estados</MenuItem>
                    <MenuItem value="completed">Completadas</MenuItem>
                    <MenuItem value="pending">Pendientes</MenuItem>
                    <MenuItem value="cancelled">Canceladas</MenuItem>
                    <MenuItem value="approved">Aprobadas</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Button
                  fullWidth
                  variant="contained"
                  startIcon={<RefreshIcon />}
                  onClick={refreshData}
                  disabled={loading}
                  sx={{ height: '40px' }}
                >
                  Actualizar
                </Button>
              </Grid>
            </Grid>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Mostrando {filteredOrders.length} registros
              {searchTerm && ` para "${searchTerm}"`}
            </Typography>
          </Card>

          {/* Tabla de Órdenes */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lista de Órdenes
              </Typography>
              {loading && <LinearProgress />}
              
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>ID Order</TableCell>
                      <TableCell>Comprador</TableCell>
                      <TableCell>Contacto</TableCell>
                      <TableCell align="right">Monto</TableCell>
                      <TableCell align="center">Tickets</TableCell>
                      <TableCell>Referencia</TableCell>
                      <TableCell>Estado</TableCell>
                      <TableCell>Fecha</TableCell>
                      <TableCell align="center">Acciones</TableCell>
                    </TableRow>
                  </TableHead>
<TableBody>
  {paginatedOrders.map((order) => (
    <TableRow key={order._id} hover>
      {/* ✅ COLUMNA ID ORDER */}
      <TableCell>
        <Tooltip title={`ORDER ID completo: ${order._id}`} arrow>
          <Typography 
            variant="body2" 
            color="text.secondary" 
            fontFamily="monospace" 
            sx={{ cursor: 'help' }}
          >
            #{getShortId(order._id)}
          </Typography>
        </Tooltip>
      </TableCell>

      {/* ✅ COLUMNA COMPRADOR (SOLO UNA) */}
      <TableCell>
        <Box>
          <Typography variant="subtitle2" fontWeight="bold">
            {order.buyerName || 'Sin nombre'}
          </Typography>
          {order.buyerId && order.buyerId !== 'Sin ID' && (
            <Typography variant="caption" color="text.secondary">
              ID: {order.buyerId}
            </Typography>
          )}
        </Box>
      </TableCell>

      {/* ✅ COLUMNA CONTACTO */}
      <TableCell>
        <Stack spacing={0.5}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption">
              {order.buyerEmail || 'Sin email'}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <PhoneIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption">
              {order.buyerPhone || 'Sin teléfono'}
            </Typography>
          </Box>
        </Stack>
      </TableCell>

      {/* ✅ COLUMNA MONTO */}
      <TableCell align="right">
        <Typography variant="subtitle2" fontWeight="bold" color="success.main">
          {formatCurrency(order.amount, order.currency)}
        </Typography>
      </TableCell>

      {/* ✅ COLUMNA TICKETS */}
      <TableCell align="center">
        <Chip
          icon={<TicketIcon />}
          label={order.ticketCount || 0}
          size="small"
          variant="outlined"
        />
      </TableCell>

      {/* ✅ COLUMNA REFERENCIA */}
      <TableCell>
        <Typography variant="body2">
          {order.paymentReference ? `#${order.paymentReference}` : 'Sin referencia'}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {order.bank || 'Sin banco'}
        </Typography>
      </TableCell>

      {/* ✅ COLUMNA ESTADO */}
      <TableCell>
        <Chip
          icon={getStatusIcon(order.status)}
          label={getStatusLabel(order.status)}
          color={getStatusColor(order.status)}
          size="small"
        />
      </TableCell>

      {/* ✅ COLUMNA FECHA */}
      <TableCell>
        <Typography variant="caption">
          {formatDate(order.createdAt)}
        </Typography>
      </TableCell>

      {/* ✅ COLUMNA ACCIONES */}
      <TableCell align="center">
        <Stack direction="row" spacing={0.5} justifyContent="center">
          <Tooltip title="Editar orden">
            <IconButton
              size="small"
              onClick={() => openEditDialog(order)}
              color="primary"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Gestionar tickets">
            <IconButton
              size="small"
              onClick={() => openTicketDialog(order)}
              color="secondary"
            >
              <TicketIcon />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Eliminar orden">
            <IconButton
              size="small"
              onClick={() => deleteOrder(order._id)}
              color="error"
              disabled={loading}
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </TableCell>
    </TableRow>
  ))}
  
  {/* ✅ MENSAJE CUANDO NO HAY ÓRDENES */}
  {paginatedOrders.length === 0 && (
    <TableRow>
      <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
        <Typography variant="body1" color="text.secondary">
          No se encontraron órdenes
          {searchTerm && ` para "${searchTerm}"`}
        </Typography>
      </TableCell>
    </TableRow>
  )}
</TableBody>
                </Table>
              </TableContainer>

              {/* Paginación */}
              <TablePagination
                rowsPerPageOptions={[10, 20, 50]}
                component="div"
                count={filteredOrders.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Filas por página:"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} de ${count !== -1 ? count : `más de ${to}`}`
                }
              />
            </CardContent>
          </Card>
        </Container>

        {/* ✅ DIÁLOGO DE EDICIÓN (CORREGIDO) */}
        <Dialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle>
            ✏️ Editar Orden #{selectedOrder && getShortId(selectedOrder._id)}
          </DialogTitle>
          <form onSubmit={handleUpdateOrder}>
            <DialogContent>
              {selectedOrder && (
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Nombre del Comprador"
                      name="buyerName"
                      defaultValue={selectedOrder.buyerName}
                      required
                      margin="normal"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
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
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Teléfono"
                      name="buyerPhone"
                      defaultValue={selectedOrder.buyerPhone}
                      margin="normal"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="ID del Comprador"
                      name="buyerId"
                      defaultValue={selectedOrder.buyerId}
                      margin="normal"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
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
                  <Grid size={{ xs: 12, sm: 6 }}>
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
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Banco"
                      name="bank"
                      defaultValue={selectedOrder.bank}
                      margin="normal"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Referencia de Pago"
                      name="paymentReference"
                      defaultValue={selectedOrder.paymentReference}
                      margin="normal"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Tickets Comprados"
                      name="ticketCount"
                      type="number"
                      defaultValue={selectedOrder.ticketCount}
                      required
                      margin="normal"
                      helperText={
                        orderTickets?.length > 0 
                          ? `${orderTickets.length} tickets actualmente asignados` 
                          : 'Cantidad de tickets que el cliente compró'
                      }
                      inputProps={{ 
                        min: orderTickets?.length || 0
                      }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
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
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button 
                type="submit" 
                variant="contained" 
                disabled={loading}
              >
                {loading ? 'Guardando...' : 'Guardar Cambios'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* ✅ DIÁLOGO DE TICKETS (SEPARADO DEL DE EDICIÓN) */}
        <Dialog
          open={ticketDialogOpen}
          onClose={() => setTicketDialogOpen(false)}
          maxWidth="lg"
          fullWidth
        >
          <DialogTitle>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography variant="h6">
                🎫 Gestión de Tickets - {selectedOrder?.buyerName || 'Sin nombre'}
              </Typography>
              <IconButton onClick={() => setTicketDialogOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            {selectedOrder && (
              <Grid container spacing={3}>
                {/* Tickets Asignados */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        <Badge badgeContent={orderTickets?.length || 0} color="primary">
                          Tickets Asignados
                        </Badge>
                      </Typography>
                      {ticketsLoading && <LinearProgress />}
                      <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                        {orderTickets?.map((ticket) => (
                          <ListItem
                            key={ticket._id}
                            secondaryAction={
                              <Tooltip title="Remover ticket">
                                <IconButton
                                  edge="end"
                                  onClick={() => removeTicket(ticket._id)}
                                  color="error"
                                  disabled={ticketsLoading}
                                >
                                  <RemoveIcon />
                                </IconButton>
                              </Tooltip>
                            }
                          >
                            <ListItemIcon>
                              <TicketIcon color="primary" />
                            </ListItemIcon>
                            <ListItemText
                              primary={`Ticket #${ticket.ticketNumber}`}
                              secondary={`ID: ${getShortId(ticket._id)}`}
                            />
                          </ListItem>
                        ))}
                        {orderTickets?.length === 0 && (
                          <ListItem>
                            <ListItemText
                              primary="No hay tickets asignados"
                              secondary="Agrega tickets desde la lista de disponibles"
                            />
                          </ListItem>
                        )}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Tickets Disponibles */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        <Badge badgeContent={availableTickets?.length || 0} color="success">
                          Tickets Disponibles
                        </Badge>
                      </Typography>
                      <List sx={{ maxHeight: 400, overflow: 'auto' }}>
                        {availableTickets?.map((ticket) => (
                          <ListItem
                            key={ticket._id}
                            secondaryAction={
                              <Tooltip title="Asignar ticket">
                                <IconButton
                                  edge="end"
                                  onClick={() => assignTicket(ticket._id)}
                                  color="success"
                                  disabled={ticketsLoading || !canAssignMoreTickets()}
                                >
                                  <AddIcon />
                                </IconButton>
                              </Tooltip>
                            }
                            sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}
                          >
                            <ListItemIcon>
                              <TicketIcon color="success" />
                            </ListItemIcon>
                            <ListItemText
                              primary={`Ticket #${ticket.ticketNumber}`}
                              secondary={`ID: ${getShortId(ticket._id)}`}
                            />
                          </ListItem>
                        ))}
                        {availableTickets?.length === 0 && (
                          <ListItem>
                            <ListItemText
                              primary="No hay tickets disponibles"
                              secondary="Todos los tickets están asignados"
                            />
                          </ListItem>
                        )}
                      </List>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Resumen Mejorado */}
                <Grid size={{ xs: 12 }}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        Resumen de la Orden
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" color="text.secondary">
                            Tickets asignados:
                          </Typography>
                          <Typography variant="h6" color={orderTickets?.length > (selectedOrder.ticketCount || 0) ? "error" : "primary"}>
                            {orderTickets?.length || 0}
                            {orderTickets?.length > (selectedOrder.ticketCount || 0) && " ⚠️"}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" color="text.secondary">
                            Tickets comprados:
                          </Typography>
                          <Typography variant="h6">
                            {selectedOrder.ticketCount || 0}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" color="text.secondary">
                            Disponibles para asignar:
                          </Typography>
                          <Typography variant="h6" color={
                            ((selectedOrder.ticketCount || 0) - (orderTickets?.length || 0)) > 0 ? "success" : "error"
                          }>
                            {Math.max(0, (selectedOrder.ticketCount || 0) - (orderTickets?.length || 0))}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 6, md: 3 }}>
                          <Typography variant="body2" color="text.secondary">
                            Monto total:
                          </Typography>
                          <Typography variant="h6" color="success.main">
                            {formatCurrency(selectedOrder.amount)}
                          </Typography>
                        </Grid>
                      </Grid>
                      
                      {/* Mensaje de estado */}
                      {(orderTickets?.length || 0) > (selectedOrder.ticketCount || 0) && (
                        <Alert severity="warning" sx={{ mt: 2 }}>
                          ⚠️ Tienes más tickets asignados que los comprados. Actualiza la cantidad en "Editar Orden".
                        </Alert>
                      )}
                      
                      {((selectedOrder.ticketCount || 0) - (orderTickets?.length || 0)) > 0 && (
                        <Alert severity="info" sx={{ mt: 2 }}>
                          💡 Puedes asignar {(selectedOrder.ticketCount || 0) - (orderTickets?.length || 0)} tickets más.
                        </Alert>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button 
              onClick={async () => {
                setTicketsLoading(true);
                await loadOrderTickets(selectedOrder._id);
                await loadAvailableTickets();
                setTicketsLoading(false);
              }}
              startIcon={<RefreshIcon />}
              disabled={ticketsLoading}
            >
              {ticketsLoading ? 'Actualizando...' : 'Actualizar Tickets'}
            </Button>
            <Button onClick={() => setTicketDialogOpen(false)}>
              Cerrar
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
}

export async function getServerSideProps() {
  try {
    const client = await clientPromise;
    const db = client.db(process.env.MONGODB_DB);
    
    const orders = await db.collection('orders')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    // Limpiar y normalizar los datos
    const cleanedOrders = orders.map(order => ({
      ...order,
      buyerName: order.buyerName || 'Sin nombre',
      buyerEmail: order.buyerEmail || 'Sin email',
      buyerPhone: order.buyerPhone || 'Sin teléfono',
      buyerId: order.buyerId || 'Sin ID',
      paymentReference: order.paymentReference || 'Sin referencia',
      bank: order.bank || 'Sin banco',
      status: order.status || 'pending',
      amount: order.amount || 0,
      ticketCount: order.ticketCount || 0,
      currency: order.currency || 'VES',
      createdAt: order.createdAt || new Date()
    }));

    return {
      props: {
        orders: JSON.parse(JSON.stringify(cleanedOrders))
      }
    };
  } catch (e) {
    console.error('Error fetching orders:', e);
    return {
      props: { orders: [] }
    };
  }
}
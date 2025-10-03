import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaDashboard, FaUsers, FaCalendar, FaEnvelope, FaBell, 
  FaPlus, FaEdit, FaTrash, FaDownload, FaSearch, FaFilter,
  FaEye, FaCheck, FaTimes, FaExclamationTriangle 
} from 'react-icons/fa';
import { useAuth } from '../contexts/useAuth';
import { useToast } from '../components/ToastProvider';

// Styled Components
const AdminContainer = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background.primary};
`;

const Sidebar = styled.div`
  width: 250px;
  background: ${({ theme }) => theme.colors.background.secondary};
  padding: 2rem 0;
  box-shadow: 2px 0 10px ${({ theme }) => theme.colors.shadow};
  
  @media (max-width: 768px) {
    position: fixed;
    left: ${({ isOpen }) => isOpen ? '0' : '-250px'};
    top: 0;
    height: 100vh;
    z-index: 1000;
    transition: left 0.3s ease;
  }
`;

const SidebarItem = styled.div`
  padding: 1rem 1.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: ${({ active, theme }) => 
    active ? theme.colors.primary : theme.colors.text.secondary};
  background: ${({ active, theme }) => 
    active ? `${theme.colors.primary}15` : 'transparent'};
  border-right: ${({ active, theme }) => 
    active ? `3px solid ${theme.colors.primary}` : '3px solid transparent'};
  
  &:hover {
    background: ${({ theme }) => `${theme.colors.primary}10`};
    color: ${({ theme }) => theme.colors.primary};
  }
  
  transition: all 0.3s ease;
`;

const MainContent = styled.div`
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
`;

const PageTitle = styled.h1`
  font-size: 2rem;
  color: ${({ theme }) => theme.colors.text.primary};
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  
  @media (max-width: 768px) {
    width: 100%;
    justify-content: flex-start;
  }
`;

const Button = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  
  background: ${({ variant, theme }) => {
    switch (variant) {
      case 'primary': return theme.colors.primary;
      case 'danger': return '#dc3545';
      case 'success': return '#28a745';
      case 'warning': return '#ffc107';
      default: return theme.colors.background.tertiary;
    }
  }};
  
  color: ${({ variant }) => 
    ['primary', 'danger', 'success'].includes(variant) ? 'white' : 'inherit'};
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const StatCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.background.secondary};
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px ${({ theme }) => theme.colors.shadow};
  text-align: center;
`;

const StatNumber = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${({ color, theme }) => color || theme.colors.primary};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: 0.9rem;
`;

const DataTable = styled.div`
  background: ${({ theme }) => theme.colors.background.secondary};
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px ${({ theme }) => theme.colors.shadow};
`;

const TableHeader = styled.div`
  background: ${({ theme }) => theme.colors.primary};
  color: white;
  padding: 1rem;
  display: flex;
  justify-content: between;
  align-items: center;
  gap: 1rem;
`;

const SearchBar = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  flex: 1;
`;

const SearchInput = styled.input`
  flex: 1;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.7);
  }
  
  &:focus {
    outline: none;
    background: rgba(255, 255, 255, 0.3);
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableRow = styled.tr`
  border-bottom: 1px solid ${({ theme }) => theme.colors.background.tertiary};
  
  &:hover {
    background: ${({ theme }) => theme.colors.background.tertiary};
  }
`;

const TableCell = styled.td`
  padding: 1rem;
  text-align: left;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const TableHeaderCell = styled.th`
  padding: 1rem;
  text-align: left;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.primary};
  background: ${({ theme }) => theme.colors.background.tertiary};
`;

const StatusBadge = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  
  background: ${({ status }) => {
    switch (status) {
      case 'active': 
      case 'registered':
      case 'completed': return '#10B981';
      case 'pending':
      case 'upcoming': return '#3B82F6';
      case 'cancelled':
      case 'inactive': return '#EF4444';
      case 'draft': return '#6B7280';
      default: return '#6B7280';
    }
  }};
  
  color: white;
`;

const Modal = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
`;

const ModalContent = styled(motion.div)`
  background: ${({ theme }) => theme.colors.background.secondary};
  border-radius: 12px;
  padding: 2rem;
  max-width: 600px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.text.primary};
  margin: 0;
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid ${({ theme }) => theme.colors.background.tertiary};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid ${({ theme }) => theme.colors.background.tertiary};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  resize: vertical;
  min-height: 100px;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid ${({ theme }) => theme.colors.background.tertiary};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

// Main Admin Dashboard Component
const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({});
  const [registrations, setRegistrations] = useState([]);
  const [events, setEvents] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  // Check if user is admin
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      showError('Access denied. Admin privileges required.');
      return;
    }
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      showError('Failed to fetch statistics');
    }
  };

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/registrations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRegistrations(data.registrations);
      }
    } catch (error) {
      showError('Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/events', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setEvents(data.events);
      }
    } catch (error) {
      showError('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/contacts', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setContacts(data.contacts);
      }
    } catch (error) {
      showError('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    
    switch (tab) {
      case 'registrations':
        fetchRegistrations();
        break;
      case 'events':
        fetchEvents();
        break;
      case 'contacts':
        fetchContacts();
        break;
      default:
        break;
    }
  };

  const handleCreateEvent = () => {
    setModalType('createEvent');
    setSelectedItem(null);
    setShowModal(true);
  };

  const handleEditEvent = (event) => {
    setModalType('editEvent');
    setSelectedItem(event);
    setShowModal(true);
  };

  const handleCreateNotification = () => {
    setModalType('createNotification');
    setSelectedItem(null);
    setShowModal(true);
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: FaDashboard },
    { id: 'events', label: 'Events', icon: FaCalendar },
    { id: 'registrations', label: 'Registrations', icon: FaUsers },
    { id: 'contacts', label: 'Contacts', icon: FaEnvelope },
    { id: 'notifications', label: 'Notifications', icon: FaBell },
    { id: 'users', label: 'Users', icon: FaUsers }
  ];

  const renderDashboard = () => (
    <div>
      <PageHeader>
        <PageTitle>
          <FaDashboard />
          Admin Dashboard
        </PageTitle>
      </PageHeader>
      
      <StatsGrid>
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <StatNumber color="#4285f4">{stats.totalUsers || 0}</StatNumber>
          <StatLabel>Total Users</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <StatNumber color="#db4437">{stats.totalEvents || 0}</StatNumber>
          <StatLabel>Total Events</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <StatNumber color="#0f9d58">{stats.totalRegistrations || 0}</StatNumber>
          <StatLabel>Total Registrations</StatLabel>
        </StatCard>
        
        <StatCard
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <StatNumber color="#f4b400">{stats.totalContacts || 0}</StatNumber>
          <StatLabel>Contact Messages</StatLabel>
        </StatCard>
      </StatsGrid>

      {/* Recent activity would go here */}
    </div>
  );

  const renderEvents = () => (
    <div>
      <PageHeader>
        <PageTitle>
          <FaCalendar />
          Event Management
        </PageTitle>
        <ActionButtons>
          <Button variant="primary" onClick={handleCreateEvent}>
            <FaPlus />
            Create Event
          </Button>
        </ActionButtons>
      </PageHeader>

      <DataTable>
        <TableHeader>
          <SearchBar>
            <SearchInput
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button>
              <FaSearch />
            </Button>
          </SearchBar>
        </TableHeader>

        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>Title</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Venue</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Registrations</TableHeaderCell>
              <TableHeaderCell>Actions</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {events.filter(event => 
              event.title.toLowerCase().includes(searchTerm.toLowerCase())
            ).map(event => (
              <TableRow key={event._id}>
                <TableCell>{event.title}</TableCell>
                <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                <TableCell>{event.venue}</TableCell>
                <TableCell>
                  <StatusBadge status={event.status}>
                    {event.status}
                  </StatusBadge>
                </TableCell>
                <TableCell>{event.registrationCount || 0}</TableCell>
                <TableCell>
                  <Button onClick={() => handleEditEvent(event)}>
                    <FaEdit />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </DataTable>
    </div>
  );

  const renderRegistrations = () => (
    <div>
      <PageHeader>
        <PageTitle>
          <FaUsers />
          Registration Management
        </PageTitle>
        <ActionButtons>
          <Button>
            <FaDownload />
            Export CSV
          </Button>
        </ActionButtons>
      </PageHeader>

      <DataTable>
        <TableHeader>
          <SearchBar>
            <SearchInput
              placeholder="Search registrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </SearchBar>
        </TableHeader>

        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>Event</TableHeaderCell>
              <TableHeaderCell>College</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Date</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {registrations.filter(reg => 
              reg.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
              reg.email.toLowerCase().includes(searchTerm.toLowerCase())
            ).map(registration => (
              <TableRow key={registration._id}>
                <TableCell>{registration.fullName}</TableCell>
                <TableCell>{registration.email}</TableCell>
                <TableCell>{registration.eventId?.title || 'Unknown'}</TableCell>
                <TableCell>{registration.college}</TableCell>
                <TableCell>
                  <StatusBadge status={registration.status || 'registered'}>
                    {registration.status || 'registered'}
                  </StatusBadge>
                </TableCell>
                <TableCell>{new Date(registration.createdAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </DataTable>
    </div>
  );

  if (!user || user.role !== 'admin') {
    return (
      <AdminContainer>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          width: '100%', 
          textAlign: 'center' 
        }}>
          <div>
            <FaExclamationTriangle size={48} style={{ marginBottom: '1rem', color: '#f4b400' }} />
            <h2>Access Denied</h2>
            <p>You need admin privileges to access this page.</p>
          </div>
        </div>
      </AdminContainer>
    );
  }

  return (
    <AdminContainer>
      <Sidebar isOpen={sidebarOpen}>
        {sidebarItems.map(item => (
          <SidebarItem
            key={item.id}
            active={activeTab === item.id}
            onClick={() => handleTabChange(item.id)}
          >
            <item.icon />
            {item.label}
          </SidebarItem>
        ))}
      </Sidebar>

      <MainContent>
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'events' && renderEvents()}
          {activeTab === 'registrations' && renderRegistrations()}
          {/* Add other tabs here */}
        </AnimatePresence>
      </MainContent>

      {/* Modal for forms would go here */}
    </AdminContainer>
  );
};

export default AdminDashboard;
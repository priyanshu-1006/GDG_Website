import React, { useState, useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  Star,
  ChevronRight,
  Grid,
  List,
  Zap,
  Bookmark,
  Share2
} from 'lucide-react';

// Animations
const shimmer = keyframes`
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background.primary};
  padding-top: 5rem;
`;

const HeroSection = styled.section`
  background: linear-gradient(135deg, 
    rgba(66, 133, 244, 0.1), 
    rgba(219, 68, 55, 0.05)
  );
  padding: 4rem 1rem;
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%234285f4' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E") repeat;
    opacity: 0.3;
  }
`;

const HeroContent = styled(motion.div)`
  max-width: 800px;
  margin: 0 auto;
  position: relative;
  z-index: 2;

  h1 {
    font-size: clamp(2.5rem, 6vw, 4rem);
    font-weight: 800;
    margin-bottom: 1rem;
    background: linear-gradient(135deg, 
      ${({ theme }) => theme.colors.text.primary}, 
      ${({ theme }) => theme.colors.primary.blue}
    );
    background-clip: text;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  p {
    font-size: 1.25rem;
    color: ${({ theme }) => theme.colors.text.secondary};
    margin-bottom: 2rem;
    line-height: 1.6;
  }
`;

const SearchAndFilterContainer = styled(motion.div)`
  max-width: 1200px;
  margin: 0 auto 3rem;
  padding: 0 1rem;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const SearchBox = styled.div`
  flex: 1;
  min-width: 300px;
  position: relative;

  input {
    width: 100%;
    padding: 1rem 1rem 1rem 3rem;
    border: none;
    border-radius: 25px;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: ${({ theme }) => theme.colors.text.primary};
    font-size: 1rem;
    transition: all 0.3s ease;

    &:focus {
      outline: none;
      background: rgba(255, 255, 255, 0.15);
      border-color: ${({ theme }) => theme.colors.primary.blue};
      box-shadow: 0 0 20px rgba(66, 133, 244, 0.3);
    }

    &::placeholder {
      color: ${({ theme }) => theme.colors.text.tertiary};
    }
  }

  .search-icon {
    position: absolute;
    left: 1rem;
    top: 50%;
    transform: translateY(-50%);
    color: ${({ theme }) => theme.colors.text.tertiary};
  }
`;

const FilterContainer = styled.div`
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
`;

const FilterChip = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 20px;
  background: ${({ active, theme }) => 
    active 
      ? `linear-gradient(135deg, ${theme.colors.primary.blue}, ${theme.colors.primary.red})`
      : 'rgba(255, 255, 255, 0.1)'
  };
  color: ${({ active, theme }) => 
    active ? 'white' : theme.colors.text.primary
  };
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid ${({ active, theme }) => 
    active ? 'transparent' : 'rgba(255, 255, 255, 0.2)'
  };

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  }
`;

const ViewToggle = styled.div`
  display: flex;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 0.25rem;
  backdrop-filter: blur(10px);
`;

const ViewButton = styled(motion.button)`
  padding: 0.75rem;
  border: none;
  border-radius: 10px;
  background: ${({ active, theme }) => 
    active ? theme.colors.primary.blue : 'transparent'
  };
  color: ${({ active }) => active ? 'white' : 'inherit'};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${({ active, theme }) => 
      active ? theme.colors.primary.blue : 'rgba(255, 255, 255, 0.1)'
    };
  }
`;

const EventsContainer = styled(motion.div)`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
`;

const EventsGrid = styled(motion.div)`
  display: grid;
  grid-template-columns: ${({ view }) => 
    view === 'grid' ? 'repeat(auto-fit, minmax(350px, 1fr))' : '1fr'
  };
  gap: 2rem;
  margin-bottom: 3rem;
`;

const EventCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: all 0.4s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    border-color: ${({ theme }) => theme.colors.primary.blue};
  }

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, 
      ${({ theme }) => theme.colors.primary.blue}, 
      ${({ theme }) => theme.colors.primary.red}
    );
    animation: ${shimmer} 2s infinite;
  }
`;

const EventImage = styled.div`
  height: 200px;
  background: linear-gradient(135deg, 
    ${({ theme }) => theme.colors.primary.blue}, 
    ${({ theme }) => theme.colors.primary.red}
  );
  position: relative;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.4s ease;
  }

  &:hover img {
    transform: scale(1.05);
  }
`;

const EventBadge = styled.div`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 15px;
  font-size: 0.875rem;
  font-weight: 600;
  backdrop-filter: blur(10px);
`;

const EventContent = styled.div`
  padding: 1.5rem;

  h3 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
    color: ${({ theme }) => theme.colors.text.primary};
    line-height: 1.3;
  }

  .event-description {
    color: ${({ theme }) => theme.colors.text.secondary};
    line-height: 1.6;
    margin-bottom: 1rem;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
`;

const EventMeta = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: ${({ theme }) => theme.colors.text.tertiary};
    font-size: 0.875rem;

    svg {
      color: ${({ theme }) => theme.colors.primary.blue};
    }
  }
`;

const EventActions = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
`;

const ActionButton = styled(motion.button)`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 15px;
  background: ${({ primary, theme }) => 
    primary 
      ? `linear-gradient(135deg, ${theme.colors.primary.blue}, ${theme.colors.primary.red})`
      : 'transparent'
  };
  color: ${({ primary }) => primary ? 'white' : 'inherit'};
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${({ primary }) => 
      primary ? '0 10px 25px rgba(66, 133, 244, 0.3)' : 'none'
    };
  }
`;

const SecondaryActions = styled.div`
  display: flex;
  gap: 0.5rem;

  button {
    padding: 0.5rem;
    border: none;
    border-radius: 10px;
    background: rgba(255, 255, 255, 0.1);
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
      transform: scale(1.1);
    }
  }
`;

const LoadingCard = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border-radius: 20px;
  overflow: hidden;
  animation: ${pulse} 1.5s infinite;

  .loading-image {
    height: 200px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      animation: ${shimmer} 1.5s infinite;
    }
  }

  .loading-content {
    padding: 1.5rem;

    .loading-title {
      height: 24px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      margin-bottom: 0.5rem;
    }

    .loading-text {
      height: 16px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 4px;
      margin-bottom: 0.5rem;
    }
  }
`;

const EmptyState = styled(motion.div)`
  text-align: center;
  padding: 4rem 2rem;
  color: ${({ theme }) => theme.colors.text.secondary};

  .empty-icon {
    font-size: 4rem;
    margin-bottom: 1rem;
    opacity: 0.5;
  }

  h3 {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
  }

  p {
    font-size: 1rem;
    line-height: 1.6;
  }
`;

// Component
const ModernEventsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredEvents, setFilteredEvents] = useState([]);

  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  const filters = [
    { id: 'all', label: 'All Events', icon: Grid },
    { id: 'upcoming', label: 'Upcoming', icon: Calendar },
    { id: 'workshops', label: 'Workshops', icon: Zap },
    { id: 'talks', label: 'Tech Talks', icon: Users },
    { id: 'hackathons', label: 'Hackathons', icon: Star }
  ];

  // Mock data - replace with actual API call
  useEffect(() => {
    const mockEvents = [
      {
        id: 1,
        title: "React Advanced Workshop",
        description: "Deep dive into advanced React patterns and best practices",
        date: "2025-11-15",
        time: "10:00 AM",
        location: "Tech Hub, MMMUT",
        attendees: 45,
        maxAttendees: 50,
        type: "workshops",
        status: "upcoming",
        image: "/api/placeholder/400/200"
      },
      {
        id: 2,
        title: "AI/ML Tech Talk",
        description: "Exploring the future of Artificial Intelligence and Machine Learning",
        date: "2025-11-20",
        time: "2:00 PM",
        location: "Auditorium, MMMUT",
        attendees: 120,
        maxAttendees: 150,
        type: "talks",
        status: "upcoming",
        image: "/api/placeholder/400/200"
      },
      {
        id: 3,
        title: "Web3 Hackathon",
        description: "Build the future of decentralized applications",
        date: "2025-11-25",
        time: "9:00 AM",
        location: "Innovation Lab, MMMUT",
        attendees: 80,
        maxAttendees: 100,
        type: "hackathons",
        status: "upcoming",
        image: "/api/placeholder/400/200"
      }
    ];

    setTimeout(() => {
      setEvents(mockEvents);
      setLoading(false);
    }, 1500);
  }, []);

  // Filter events
  useEffect(() => {
    let filtered = events;

    if (activeFilter !== 'all') {
      filtered = filtered.filter(event => event.type === activeFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
  }, [events, activeFilter, searchTerm]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <PageContainer ref={ref}>
      <HeroSection>
        <HeroContent
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
        >
          <h1>Upcoming Events</h1>
          <p>
            Discover amazing tech events, workshops, and meetups. 
            Join our community and level up your skills together.
          </p>
        </HeroContent>
      </HeroSection>

      <SearchAndFilterContainer
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <SearchBox>
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </SearchBox>

        <FilterContainer>
          {filters.map((filter) => (
            <FilterChip
              key={filter.id}
              active={activeFilter === filter.id}
              onClick={() => setActiveFilter(filter.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {filter.label}
            </FilterChip>
          ))}
        </FilterContainer>

        <ViewToggle>
          <ViewButton
            active={viewMode === 'grid'}
            onClick={() => setViewMode('grid')}
            whileHover={{ scale: 1.05 }}
          >
            <Grid size={18} />
          </ViewButton>
          <ViewButton
            active={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            whileHover={{ scale: 1.05 }}
          >
            <List size={18} />
          </ViewButton>
        </ViewToggle>
      </SearchAndFilterContainer>

      <EventsContainer>
        <AnimatePresence mode="wait">
          {loading ? (
            <EventsGrid view={viewMode}>
              {Array.from({ length: 6 }).map((_, index) => (
                <LoadingCard key={index}>
                  <div className="loading-image" />
                  <div className="loading-content">
                    <div className="loading-title" />
                    <div className="loading-text" />
                    <div className="loading-text" />
                  </div>
                </LoadingCard>
              ))}
            </EventsGrid>
          ) : filteredEvents.length > 0 ? (
            <EventsGrid 
              view={viewMode}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {filteredEvents.map((event, index) => (
                <EventCard
                  key={event.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  layout
                >
                  <EventImage>
                    <img src={event.image} alt={event.title} />
                    <EventBadge>{event.status}</EventBadge>
                  </EventImage>

                  <EventContent>
                    <h3>{event.title}</h3>
                    <p className="event-description">{event.description}</p>

                    <EventMeta>
                      <div className="meta-item">
                        <Calendar size={16} />
                        <span>{event.date}</span>
                      </div>
                      <div className="meta-item">
                        <Clock size={16} />
                        <span>{event.time}</span>
                      </div>
                      <div className="meta-item">
                        <MapPin size={16} />
                        <span>{event.location}</span>
                      </div>
                      <div className="meta-item">
                        <Users size={16} />
                        <span>{event.attendees}/{event.maxAttendees}</span>
                      </div>
                    </EventMeta>

                    <EventActions>
                      <ActionButton
                        primary
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Register Now
                        <ChevronRight size={16} style={{ marginLeft: '0.5rem' }} />
                      </ActionButton>

                      <SecondaryActions>
                        <motion.button whileHover={{ scale: 1.1 }}>
                          <Bookmark size={16} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }}>
                          <Share2 size={16} />
                        </motion.button>
                      </SecondaryActions>
                    </EventActions>
                  </EventContent>
                </EventCard>
              ))}
            </EventsGrid>
          ) : (
            <EmptyState
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="empty-icon">📅</div>
              <h3>No events found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </EmptyState>
          )}
        </AnimatePresence>
      </EventsContainer>
    </PageContainer>
  );
};

export default ModernEventsPage;
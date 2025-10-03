import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaCalendar, FaCode, FaTrophy, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { SiLeetcode, SiCodechef, SiGithub } from 'react-icons/si';
import { useAuth } from '../contexts/useAuth';
import { useToast } from '../components/ToastProvider';
import OptimizedImage from '../components/OptimizedImage';

// Styled Components
const ProfileContainer = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
`;

const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 2rem;
  background: ${({ theme }) => theme.colors.background.secondary};
  padding: 2rem;
  border-radius: 16px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 20px ${({ theme }) => theme.colors.shadow};
  
  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

const ProfileImage = styled.div`
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  border: 4px solid ${({ theme }) => theme.colors.primary};
`;

const ProfileInfo = styled.div`
  flex: 1;
`;

const ProfileName = styled.h1`
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ProfileEmail = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-bottom: 1rem;
`;

const ProfileActions = styled.div`
  display: flex;
  gap: 1rem;
  
  @media (max-width: 768px) {
    justify-content: center;
  }
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: ${({ variant, theme }) => 
    variant === 'primary' ? theme.colors.primary : theme.colors.background.tertiary};
  color: ${({ variant }) => variant === 'primary' ? 'white' : 'inherit'};
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  }
`;

const TabContainer = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
  border-bottom: 2px solid ${({ theme }) => theme.colors.background.secondary};
  
  @media (max-width: 768px) {
    overflow-x: auto;
    padding-bottom: 1rem;
  }
`;

const Tab = styled.button`
  padding: 1rem 1.5rem;
  border: none;
  background: none;
  color: ${({ active, theme }) => 
    active ? theme.colors.primary : theme.colors.text.secondary};
  border-bottom: 2px solid ${({ active, theme }) => 
    active ? theme.colors.primary : 'transparent'};
  cursor: pointer;
  transition: all 0.3s ease;
  white-space: nowrap;
  
  &:hover {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const TabContent = styled(motion.div)`
  background: ${({ theme }) => theme.colors.background.secondary};
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 10px ${({ theme }) => theme.colors.shadow};
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const EventCard = styled(motion.div)`
  background: ${({ theme }) => theme.colors.background.primary};
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1rem;
  border-left: 4px solid ${({ theme }) => theme.colors.primary};
  box-shadow: 0 2px 8px ${({ theme }) => theme.colors.shadow};
  transition: transform 0.3s ease;
  
  &:hover {
    transform: translateX(8px);
  }
`;

const EventHeader = styled.div`
  display: flex;
  justify-content: between;
  align-items: flex-start;
  margin-bottom: 1rem;
  
  @media (max-width: 768px) {
    flex-direction: column;
    gap: 0.5rem;
  }
`;

const EventTitle = styled.h3`
  font-size: 1.2rem;
  color: ${({ theme }) => theme.colors.text.primary};
  margin-bottom: 0.25rem;
`;

const EventDate = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: 0.9rem;
`;

const EventStatus = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  background: ${({ status, theme }) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'upcoming': return '#3B82F6';
      case 'ongoing': return '#F59E0B';
      default: return theme.colors.text.secondary;
    }
  }};
  color: white;
`;

const EventDescription = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: 1.5;
`;

const CodingStatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const CodingPlatformCard = styled.div`
  background: ${({ theme }) => theme.colors.background.primary};
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 2px 8px ${({ theme }) => theme.colors.shadow};
  border: 2px solid ${({ platform }) => {
    switch (platform) {
      case 'leetcode': return '#FFA116';
      case 'codechef': return '#5B4638';
      case 'github': return '#333';
      default: return 'transparent';
    }
  }};
`;

const PlatformIcon = styled.div`
  font-size: 2.5rem;
  margin-bottom: 1rem;
  color: ${({ platform }) => {
    switch (platform) {
      case 'leetcode': return '#FFA116';
      case 'codechef': return '#5B4638';
      case 'github': return '#333';
      default: return '#666';
    }
  }};
`;

const PlatformName = styled.h3`
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const PlatformStats = styled.div`
  display: flex;
  justify-content: space-around;
  margin-top: 1rem;
`;

const StatItem = styled.div`
  text-align: center;
`;

const StatValue = styled.div`
  font-size: 1.5rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.primary};
`;

const StatLabel = styled.div`
  font-size: 0.8rem;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const EditableField = styled.div`
  position: relative;
  margin-bottom: 1rem;
`;

const EditableInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 2px solid ${({ theme }) => theme.colors.background.tertiary};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.background.primary};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: 1rem;
  
  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const EditableLabel = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const LoadingState = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

// Sample data - In real app, this would come from API
const sampleEvents = [
  {
    id: 1,
    title: "Google I/O Extended 2024",
    description: "Annual developer conference showcasing latest Google technologies",
    date: "2024-05-14",
    status: "completed",
    role: "Participant",
    certificate: true
  },
  {
    id: 2,
    title: "Android Study Jam",
    description: "Hands-on workshop for Android app development",
    date: "2024-03-20",
    status: "completed",
    role: "Mentor",
    certificate: true
  },
  {
    id: 3,
    title: "Web Development Bootcamp",
    description: "Intensive course covering modern web technologies",
    date: "2024-12-15",
    status: "upcoming",
    role: "Participant",
    certificate: false
  }
];

const ProfileSection = () => {
  const [activeTab, setActiveTab] = useState('events');
  const [isEditing, setIsEditing] = useState(false);
  const [events, setEvents] = useState([]);
  const [codingStats, setCodingStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [editData, setEditData] = useState({});
  
  const { user, updateProfile } = useAuth();
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    if (user) {
      fetchUserEvents();
      fetchCodingStats();
      setEditData({
        leetcodeUsername: user.leetcodeUsername || '',
        codechefUsername: user.codechefUsername || '',
        githubUsername: user.githubUsername || '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  const fetchUserEvents = async () => {
    setLoading(true);
    try {
      // In real app, fetch from API
      await new Promise(resolve => setTimeout(resolve, 1000));
      setEvents(sampleEvents);
    } catch (error) {
      showError('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const fetchCodingStats = async () => {
    if (!user?.leetcodeUsername && !user?.codechefUsername) return;
    
    try {
      // In real app, fetch from respective APIs
      const stats = {
        leetcode: user.leetcodeUsername ? {
          username: user.leetcodeUsername,
          problemsSolved: 245,
          rank: 'Knight',
          contestRating: 1654,
          badges: 3
        } : null,
        codechef: user.codechefUsername ? {
          username: user.codechefUsername,
          rating: 1892,
          stars: '4★',
          globalRank: 15420,
          countryRank: 2341
        } : null,
        github: user.githubUsername ? {
          username: user.githubUsername,
          publicRepos: 42,
          followers: 123,
          contributions: 1247
        } : null
      };
      setCodingStats(stats);
    } catch (error) {
      showError('Failed to fetch coding statistics');
    }
  };

  const handleSave = async () => {
    try {
      await updateProfile(editData);
      setIsEditing(false);
      showSuccess('Profile updated successfully');
      fetchCodingStats(); // Refresh stats with new usernames
    } catch (error) {
      showError('Failed to update profile');
    }
  };

  const handleCancel = () => {
    setEditData({
      leetcodeUsername: user.leetcodeUsername || '',
      codechefUsername: user.codechefUsername || '',
      githubUsername: user.githubUsername || '',
      bio: user.bio || ''
    });
    setIsEditing(false);
  };

  const renderEvents = () => (
    <TabContent
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <SectionTitle>
        <FaCalendar />
        Event Participation History
      </SectionTitle>
      
      {loading ? (
        <LoadingState>Loading events...</LoadingState>
      ) : events.length > 0 ? (
        events.map(event => (
          <EventCard
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <EventHeader>
              <div>
                <EventTitle>{event.title}</EventTitle>
                <EventDate>{new Date(event.date).toLocaleDateString()}</EventDate>
              </div>
              <EventStatus status={event.status}>
                {event.status.toUpperCase()}
              </EventStatus>
            </EventHeader>
            <EventDescription>{event.description}</EventDescription>
            <div style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#666' }}>
              Role: {event.role} • 
              {event.certificate && ' Certificate Available'}
            </div>
          </EventCard>
        ))
      ) : (
        <EmptyState>
          <FaCalendar size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
          <p>No events participated yet</p>
        </EmptyState>
      )}
    </TabContent>
  );

  const renderCodingStats = () => (
    <TabContent
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <SectionTitle>
        <FaCode />
        Coding Platform Statistics
      </SectionTitle>
      
      <CodingStatsGrid>
        {/* LeetCode Card */}
        <CodingPlatformCard platform="leetcode">
          <PlatformIcon platform="leetcode">
            <SiLeetcode />
          </PlatformIcon>
          <PlatformName>LeetCode</PlatformName>
          {codingStats.leetcode ? (
            <PlatformStats>
              <StatItem>
                <StatValue>{codingStats.leetcode.problemsSolved}</StatValue>
                <StatLabel>Problems</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.leetcode.rank}</StatValue>
                <StatLabel>Rank</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.leetcode.contestRating}</StatValue>
                <StatLabel>Rating</StatLabel>
              </StatItem>
            </PlatformStats>
          ) : (
            <p style={{ color: '#666', marginTop: '1rem' }}>
              {user?.leetcodeUsername ? 'Loading stats...' : 'Username not set'}
            </p>
          )}
        </CodingPlatformCard>

        {/* CodeChef Card */}
        <CodingPlatformCard platform="codechef">
          <PlatformIcon platform="codechef">
            <SiCodechef />
          </PlatformIcon>
          <PlatformName>CodeChef</PlatformName>
          {codingStats.codechef ? (
            <PlatformStats>
              <StatItem>
                <StatValue>{codingStats.codechef.rating}</StatValue>
                <StatLabel>Rating</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.codechef.stars}</StatValue>
                <StatLabel>Stars</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.codechef.globalRank}</StatValue>
                <StatLabel>Global Rank</StatLabel>
              </StatItem>
            </PlatformStats>
          ) : (
            <p style={{ color: '#666', marginTop: '1rem' }}>
              {user?.codechefUsername ? 'Loading stats...' : 'Username not set'}
            </p>
          )}
        </CodingPlatformCard>

        {/* GitHub Card */}
        <CodingPlatformCard platform="github">
          <PlatformIcon platform="github">
            <SiGithub />
          </PlatformIcon>
          <PlatformName>GitHub</PlatformName>
          {codingStats.github ? (
            <PlatformStats>
              <StatItem>
                <StatValue>{codingStats.github.publicRepos}</StatValue>
                <StatLabel>Repos</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.github.followers}</StatValue>
                <StatLabel>Followers</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue>{codingStats.github.contributions}</StatValue>
                <StatLabel>Contributions</StatLabel>
              </StatItem>
            </PlatformStats>
          ) : (
            <p style={{ color: '#666', marginTop: '1rem' }}>
              {user?.githubUsername ? 'Loading stats...' : 'Username not set'}
            </p>
          )}
        </CodingPlatformCard>
      </CodingStatsGrid>
    </TabContent>
  );

  const renderProfile = () => (
    <TabContent
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <SectionTitle>
        <FaUser />
        Profile Information
      </SectionTitle>

      {isEditing ? (
        <div>
          <EditableField>
            <EditableLabel>LeetCode Username</EditableLabel>
            <EditableInput
              type="text"
              value={editData.leetcodeUsername}
              onChange={(e) => setEditData({...editData, leetcodeUsername: e.target.value})}
              placeholder="Enter your LeetCode username"
            />
          </EditableField>

          <EditableField>
            <EditableLabel>CodeChef Username</EditableLabel>
            <EditableInput
              type="text"
              value={editData.codechefUsername}
              onChange={(e) => setEditData({...editData, codechefUsername: e.target.value})}
              placeholder="Enter your CodeChef username"
            />
          </EditableField>

          <EditableField>
            <EditableLabel>GitHub Username</EditableLabel>
            <EditableInput
              type="text"
              value={editData.githubUsername}
              onChange={(e) => setEditData({...editData, githubUsername: e.target.value})}
              placeholder="Enter your GitHub username"
            />
          </EditableField>

          <EditableField>
            <EditableLabel>Bio</EditableLabel>
            <EditableInput
              type="text"
              value={editData.bio}
              onChange={(e) => setEditData({...editData, bio: e.target.value})}
              placeholder="Tell us about yourself"
            />
          </EditableField>

          <div style={{ display: 'flex', gap: '1rem' }}>
            <ActionButton variant="primary" onClick={handleSave}>
              <FaSave /> Save Changes
            </ActionButton>
            <ActionButton onClick={handleCancel}>
              <FaTimes /> Cancel
            </ActionButton>
          </div>
        </div>
      ) : (
        <div>
          <p><strong>Bio:</strong> {user?.bio || 'No bio provided'}</p>
          <p><strong>LeetCode:</strong> {user?.leetcodeUsername || 'Not set'}</p>
          <p><strong>CodeChef:</strong> {user?.codechefUsername || 'Not set'}</p>
          <p><strong>GitHub:</strong> {user?.githubUsername || 'Not set'}</p>
          <p><strong>Member since:</strong> {new Date(user?.createdAt).toLocaleDateString()}</p>
        </div>
      )}
    </TabContent>
  );

  const tabs = [
    { key: 'events', label: 'Events History', icon: FaCalendar },
    { key: 'coding', label: 'Coding Stats', icon: FaCode },
    { key: 'profile', label: 'Profile Info', icon: FaUser }
  ];

  if (!user) {
    return (
      <ProfileContainer>
        <EmptyState>
          <p>Please log in to view your profile</p>
        </EmptyState>
      </ProfileContainer>
    );
  }

  return (
    <ProfileContainer>
      <ProfileHeader>
        <ProfileImage>
          <OptimizedImage
            src={user.profilePhoto || "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&dpr=1"}
            alt={user.name}
            objectFit="cover"
          />
        </ProfileImage>
        <ProfileInfo>
          <ProfileName>{user.name}</ProfileName>
          <ProfileEmail>{user.email}</ProfileEmail>
          <ProfileActions>
            <ActionButton 
              variant="primary" 
              onClick={() => setIsEditing(!isEditing)}
            >
              <FaEdit /> Edit Profile
            </ActionButton>
          </ProfileActions>
        </ProfileInfo>
      </ProfileHeader>

      <TabContainer>
        {tabs.map(tab => (
          <Tab
            key={tab.key}
            active={activeTab === tab.key}
            onClick={() => setActiveTab(tab.key)}
          >
            <tab.icon style={{ marginRight: '0.5rem' }} />
            {tab.label}
          </Tab>
        ))}
      </TabContainer>

      <AnimatePresence mode="wait">
        {activeTab === 'events' && renderEvents()}
        {activeTab === 'coding' && renderCodingStats()}
        {activeTab === 'profile' && renderProfile()}
      </AnimatePresence>
    </ProfileContainer>
  );
};

export default ProfileSection;
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaTwitter, FaEnvelope, FaGlobe } from 'react-icons/fa';
import { useAuth } from '../contexts/useAuth';
import { useToast } from '../components/ToastProvider';
import OptimizedImage from '../components/OptimizedImage';

// Styled Components
const TeamSectionContainer = styled.section`
  padding: 6rem 2rem;
  background-color: ${({ theme }) => theme.colors.background.primary};
  position: relative;
  overflow: hidden;
`;

const SectionContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const SectionHeader = styled.div`
  text-align: center;
  margin-bottom: 4rem;
`;

const SectionTitle = styled.h2`
  font-size: 3rem;
  margin-bottom: 1rem;
  position: relative;
  display: inline-block;
  background: linear-gradient(135deg, #4285f4, #db4437, #f4b400, #0f9d58);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  
  @media (max-width: 768px) {
    font-size: 2rem;
  }
  
  &::after {
    content: '';
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: -0.5rem;
    height: 4px;
    width: 80px;
    background: linear-gradient(90deg, #4285f4, #db4437);
    border-radius: 2px;
  }
`;

const SectionDescription = styled.p`
  font-size: 1.2rem;
  max-width: 700px;
  margin: 0 auto;
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: 1.6;
`;

const FilterContainer = styled.div`
  display: flex;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 3rem;
  flex-wrap: wrap;
`;

const FilterButton = styled.button`
  padding: 0.75rem 1.5rem;
  border: 2px solid ${({ active, theme }) => active ? theme.colors.primary : 'transparent'};
  background: ${({ active, theme }) => 
    active ? theme.colors.primary : theme.colors.background.secondary};
  color: ${({ active, theme }) => 
    active ? '#ffffff' : theme.colors.text.primary};
  border-radius: 25px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const TeamGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  margin-bottom: 3rem;
`;

const TeamMemberCard = styled(motion.div)`
  background-color: ${({ theme }) => theme.colors.background.secondary};
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 20px ${({ theme }) => theme.colors.shadow};
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 8px 30px ${({ theme }) => theme.colors.shadow};
  }
`;

const MemberImageContainer = styled.div`
  height: 280px;
  overflow: hidden;
  position: relative;
  background: linear-gradient(135deg, #4285f4, #db4437);
  
  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 40%;
    background: linear-gradient(
      to bottom,
      transparent,
      rgba(0, 0, 0, 0.7)
    );
  }
`;

const MemberContent = styled.div`
  padding: 1.5rem;
  text-align: center;
`;

const MemberName = styled.h3`
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: ${({ theme }) => theme.colors.text.primary};
`;

const MemberRole = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
`;

const RoleBadge = styled.span`
  display: inline-block;
  background: ${({ $role, theme }) => {
    switch ($role?.toLowerCase()) {
      case 'lead': return '#4285f4';
      case 'core': return '#db4437';
      case 'organizer': return '#0f9d58';
      case 'volunteer': return '#f4b400';
      default: return theme.colors.primary;
    }
  }};
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
`;

const MemberBio = styled.p`
  font-size: 0.9rem;
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: 1.5;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const SocialLinks = styled.div`
  display: flex;
  justify-content: center;
  gap: 0.75rem;
`;

const SocialLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.background.tertiary};
  color: ${({ theme }) => theme.colors.text.secondary};
  transition: all 0.3s ease;
  
  &:hover {
    background: ${({ $platform }) => {
      switch ($platform) {
        case 'github': return '#333';
        case 'linkedin': return '#0077b5';
        case 'twitter': return '#1da1f2';
        case 'email': return '#DB4437';
        case 'website': return '#4285f4';
        default: return '#4285f4';
      }
    }};
    color: white;
    transform: translateY(-2px);
  }
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 2rem;
  margin-top: 4rem;
`;

const StatCard = styled(motion.div)`
  text-align: center;
  padding: 2rem;
  background: ${({ theme }) => theme.colors.background.secondary};
  border-radius: 12px;
  box-shadow: 0 2px 10px ${({ theme }) => theme.colors.shadow};
`;

const StatNumber = styled.div`
  font-size: 2.5rem;
  font-weight: bold;
  color: ${({ theme }) => theme.colors.primary};
  margin-bottom: 0.5rem;
`;

const StatLabel = styled.div`
  font-size: 1rem;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

// Team data with enhanced information
const teamMembers = [
  {
    id: 1,
    name: "Abhay Kumar",
    role: "Lead",
    bio: "Passionate tech leader with expertise in full-stack development and community building. Leading GDG-MMMUT with innovation and collaboration.",
    image: "/src/assets/Abhay.jpg",
    social: {
      github: "https://github.com/abhay",
      linkedin: "https://linkedin.com/in/abhay",
      twitter: "https://twitter.com/abhay",
      email: "abhay@gdg-mmmut.com"
    },
    skills: ["React", "Node.js", "Firebase", "Leadership"],
    joinDate: "2023-01-01",
    category: "leadership"
  },
  {
    id: 2,
    name: "Anurag Singh",
    role: "Core",
    bio: "Android developer and UI/UX enthusiast. Specializes in creating beautiful and functional mobile applications.",
    image: "/src/assets/Anurag.jpg",
    social: {
      github: "https://github.com/anurag",
      linkedin: "https://linkedin.com/in/anurag",
      email: "anurag@gdg-mmmut.com"
    },
    skills: ["Android", "Kotlin", "UI/UX", "Firebase"],
    joinDate: "2023-02-01",
    category: "development"
  },
  {
    id: 3,
    name: "Atishay Jain",
    role: "Organizer",
    bio: "Event management specialist and community engagement expert. Organizing impactful tech events and workshops.",
    image: "/src/assets/Atishay.jpg",
    social: {
      github: "https://github.com/atishay",
      linkedin: "https://linkedin.com/in/atishay",
      email: "atishay@gdg-mmmut.com"
    },
    skills: ["Event Management", "Community Building", "Marketing", "Design"],
    joinDate: "2023-03-01",
    category: "events"
  },
  {
    id: 4,
    name: "Avanish Kumar",
    role: "Core",
    bio: "Backend developer with expertise in cloud technologies and DevOps. Building scalable and efficient systems.",
    image: "/src/assets/Avanish.jpg",
    social: {
      github: "https://github.com/avanish",
      linkedin: "https://linkedin.com/in/avanish",
      email: "avanish@gdg-mmmut.com"
    },
    skills: ["Python", "Cloud", "DevOps", "APIs"],
    joinDate: "2023-04-01",
    category: "development"
  },
  {
    id: 5,
    name: "Kunal Sharma",
    role: "Volunteer",
    bio: "Frontend developer passionate about creating engaging user experiences and modern web technologies.",
    image: "/src/assets/Kunal.jpg",
    social: {
      github: "https://github.com/kunal",
      linkedin: "https://linkedin.com/in/kunal",
      email: "kunal@gdg-mmmut.com"
    },
    skills: ["React", "JavaScript", "CSS", "Web Design"],
    joinDate: "2023-05-01",
    category: "development"
  }
];

const teamStats = [
  { label: "Core Team", value: "15+" },
  { label: "Active Committees", value: "5" },
  { label: "Learning Programs", value: "Multiple" },
  { label: "Years Active", value: "3+" }
];

const categories = [
  { key: "all", label: "All Members" },
  { key: "leadership", label: "Leadership" },
  { key: "development", label: "Development" },
  { key: "events", label: "Events" },
  { key: "design", label: "Design" }
];

const EnhancedTeamSection = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedMember, setSelectedMember] = useState(null);
  const { user } = useAuth();
  const { showInfo } = useToast();
  
  const filteredMembers = teamMembers.filter(member => 
    selectedCategory === "all" || member.category === selectedCategory
  );

  const handleMemberClick = (member) => {
    setSelectedMember(member);
    showInfo(`Viewing ${member.name}'s profile`, {
      description: `${member.role} • ${member.skills.slice(0, 2).join(', ')}`
    });
  };

  const handleSocialClick = (platform, url, memberName) => {
    window.open(url, '_blank');
    showInfo(`Opening ${platform}`, {
      description: `Viewing ${memberName}'s ${platform} profile`
    });
  };

  return (
    <TeamSectionContainer>
      <SectionContent>
        <SectionHeader>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <SectionTitle>Our Amazing Team</SectionTitle>
            <SectionDescription>
              Meet the passionate individuals driving innovation and community growth at GDG-MMMUT.
              Our diverse team brings together expertise in technology, design, and community building.
            </SectionDescription>
          </motion.div>
        </SectionHeader>

        <FilterContainer>
          {categories.map(category => (
            <FilterButton
              key={category.key}
              active={selectedCategory === category.key}
              onClick={() => setSelectedCategory(category.key)}
            >
              {category.label}
            </FilterButton>
          ))}
        </FilterContainer>

        <TeamGrid>
          <AnimatePresence mode="wait">
            {filteredMembers.map((member, index) => (
              <TeamMemberCard
                key={member.id}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => handleMemberClick(member)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <MemberImageContainer>
                  <OptimizedImage
                    src={member.image}
                    alt={`${member.name} - ${member.role}`}
                    objectFit="cover"
                    responsive={true}
                    onLoad={() => console.log(`Loaded image for ${member.name}`)}
                    onError={() => console.error(`Failed to load image for ${member.name}`)}
                    fallbackSrc="https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&dpr=1"
                  />
                </MemberImageContainer>
                
                <MemberContent>
                  <MemberName>{member.name}</MemberName>
                  <MemberRole>
                    <RoleBadge $role={member.role}>{member.role}</RoleBadge>
                  </MemberRole>
                  <MemberBio>{member.bio}</MemberBio>
                  <SocialLinks>
                    {member.social.github && (
                      <SocialLink
                        $platform="github"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSocialClick('GitHub', member.social.github, member.name);
                        }}
                      >
                        <FaGithub />
                      </SocialLink>
                    )}
                    {member.social.linkedin && (
                      <SocialLink
                        $platform="linkedin"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSocialClick('LinkedIn', member.social.linkedin, member.name);
                        }}
                      >
                        <FaLinkedin />
                      </SocialLink>
                    )}
                    {member.social.twitter && (
                      <SocialLink
                        $platform="twitter"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSocialClick('Twitter', member.social.twitter, member.name);
                        }}
                      >
                        <FaTwitter />
                      </SocialLink>
                    )}
                    {member.social.email && (
                      <SocialLink
                        $platform="email"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSocialClick('Email', `mailto:${member.social.email}`, member.name);
                        }}
                      >
                        <FaEnvelope />
                      </SocialLink>
                    )}
                    {member.social.website && (
                      <SocialLink
                        $platform="website"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSocialClick('Website', member.social.website, member.name);
                        }}
                      >
                        <FaGlobe />
                      </SocialLink>
                    )}
                  </SocialLinks>
                </MemberContent>
              </TeamMemberCard>
            ))}
          </AnimatePresence>
        </TeamGrid>

        <StatsContainer>
          {teamStats.map((stat, index) => (
            <StatCard
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
            >
              <StatNumber>{stat.value}</StatNumber>
              <StatLabel>{stat.label}</StatLabel>
            </StatCard>
          ))}
        </StatsContainer>
      </SectionContent>
    </TeamSectionContainer>
  );
};

export default EnhancedTeamSection;
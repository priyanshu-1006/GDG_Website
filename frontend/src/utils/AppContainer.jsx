import React from 'react'
import ModernHeader from '../components/ModernHeader'
import ModernFooter from '../components/ModernFooter'
import styled from 'styled-components'
import Space from '../components/Space'
import { Outlet } from 'react-router-dom'
import BackgroundParticles from '../components/BackgroundParticles'

const Container=styled.div`
    display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: background-color 0.3s ease;
`
const Main=styled.div`
flex: 1;
`
export default function AppContainer() {
  return (
          <Container>
            <BackgroundParticles />
            <ModernHeader />
            <Main>
              <Outlet />
            </Main>
            <Space />
            <ModernFooter />
          </Container>
  )
}

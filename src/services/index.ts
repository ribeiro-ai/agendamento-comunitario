import { createContext, createElement, useContext, type ReactNode } from 'react'
import type { AppServices } from './contracts'
import { createMockServices } from './mock'

/**
 * Demo interativa de portfólio: utiliza apenas serviços em memória (`createMockServices`),
 * sem vínculo com banco de dados ou API externa. Os dados reiniciam ao recarregar a página.
 */
export function createServices(): AppServices {
  return createMockServices()
}

const ServicesContext = createContext<AppServices | null>(null)

export function ServicesProvider({ services, children }: { services: AppServices; children: ReactNode }) {
  return createElement(ServicesContext.Provider, { value: services }, children)
}

export function useServices(): AppServices {
  const services = useContext(ServicesContext)
  if (!services) throw new Error('useServices precisa de <ServicesProvider>')
  return services
}

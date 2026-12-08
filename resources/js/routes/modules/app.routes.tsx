import IRoute from '@/interfaces/IRoute'
import { lazy } from 'react'

const HomePage = lazy(() => import('@/pages/Backoffice/HomePage/HomePage'))

export enum RoutesApp {
  Home = '/'
}

export const appRoutes: IRoute[] = [
  {
    path: RoutesApp.Home,
    element: <HomePage />,
    private: true
  }
]

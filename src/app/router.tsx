import { createBrowserRouter, Navigate, Outlet } from 'react-router';

import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import HomeLayout from '@/layouts/HomeLayout';
import CommunityLayout from '@/layouts/CommunityLayout';
import CommunitySettingsLayout from '@/layouts/CommunitySettingsLayout';
import UserSettingsLayout from '@/layouts/UserSettingsLayout';

import ProtectedRoute from '@/features/auth/ProtectedRoute';
import { VoiceSessionProvider } from '@/features/voice/VoiceSessionProvider';

import SplashPage from '@/pages/SplashPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import InvitePage from '@/pages/invite/InvitePage';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import DirectMessagePage from '@/pages/dm/DirectMessagePage';
import FriendsPage from '@/pages/friends/FriendsPage';
import NotificationsPage from '@/pages/notifications/NotificationsPage';
import ProfilePage from '@/pages/profile/ProfilePage';
import ProfileEditPage from '@/pages/profile/ProfileEditPage';
import SettingsPage from '@/pages/settings/SettingsPage';
import NotificationSettingsPage from '@/pages/settings/NotificationSettingsPage';
import CommunityTextChannelPage from '@/pages/community/CommunityTextChannelPage';
import CommunityVoiceChannelPage from '@/pages/community/CommunityVoiceChannelPage';
import CommunitySettingsPage from '@/pages/community/CommunitySettingsPage';
import CommunityMembersPage from '@/pages/community/CommunityMembersPage';
import CommunityInvitationsPage from '@/pages/community/CommunityInvitationsPage';
import CommunityRolesPage from '@/pages/community/CommunityRolesPage';
import CommunityChannelsPage from '@/pages/community/CommunityChannelsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import VerifyEmailPage from '@/pages/auth/VerifyEmailPage';
import ResendVerificationPage from '@/pages/auth/ResendVerificationPage';
import OAuthCallbackPage from '@/pages/auth/OAuthCallbackPage';
import CommunityDiscoverPage from '@/pages/community/CommunityDiscoverPage';
import MyCommunitiesPage from '@/pages/community/MyCommunitiesPage';
import CommunityChannelCategoriesPage from '@/pages/community/CommunityChannelCategoriesPage';

export const router = createBrowserRouter([
  {

    element: (
      <VoiceSessionProvider>
        <Outlet />
      </VoiceSessionProvider>
    ),
    children: [
      {
        path: '/splash',
        Component: SplashPage,
      },
      {
        path: '/auth/oauth/callback',
        Component: OAuthCallbackPage,
      },
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', Component: LoginPage },
          { path: '/register', Component: RegisterPage },
          {
            path: '/verify-email',
            element: <VerifyEmailPage />,
          },
          {
            path: '/resend-verification',
            element: <ResendVerificationPage />,
          },
        ],
      },
      {
        path: '/invite/:code',
        Component: InvitePage,
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                element: <HomeLayout />,
                children: [
                  { path: '/', Component: DashboardPage },
                  { path: '/dm', Component: DirectMessagePage },
                  { path: '/dm/:conversationId', Component: DirectMessagePage },
                  { path: '/friends', Component: FriendsPage },
                  { path: '/notifications', Component: NotificationsPage },
                  { path: '/profile', Component: ProfilePage },
                  { path: '/profile/edit', Component: ProfileEditPage },
                  { path: '/community/discover', Component: CommunityDiscoverPage },
                  { path: '/community/manage', Component: MyCommunitiesPage },
                ],
              },
              {
                path: '/community',
                element: <Navigate to="/community/" replace />,
              },
              {
                path: '/community/:communityId',
                element: <CommunityLayout />,
                children: [
                  { index: true, Component: CommunityTextChannelPage },
                  { path: 'channel/:channelId', Component: CommunityTextChannelPage },
                  { path: 'voice/:channelId', Component: CommunityVoiceChannelPage },
                ],
              },
              {
                path: '*',
                Component: NotFoundPage,
              },
            ],
          },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/community/:communityId/settings',
            element: <CommunitySettingsLayout />,
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', Component: CommunitySettingsPage },
              { path: 'members', Component: CommunityMembersPage },
              { path: 'invitations', Component: CommunityInvitationsPage },
              { path: 'roles', Component: CommunityRolesPage },
              { path: 'channels', Component: CommunityChannelsPage },
              {
                path: 'channel-categories',
                Component: CommunityChannelCategoriesPage,
              },
            ],
          },
        ],
      },

      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/settings',
            element: <UserSettingsLayout />,
            children: [
              { index: true, element: <Navigate to="account" replace /> },
              { path: 'account', Component: SettingsPage },
              { path: 'notifications', Component: NotificationSettingsPage },
            ],
          },
        ],
      },
    ],
  },
]);
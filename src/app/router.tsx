import { createBrowserRouter } from "react-router";

import DashboardLayout from "@/layouts/DashboardLayout";
import CommunityTextChannelPage from "@/pages/community/CommunityTextChannelPage";
import DashboardPage from "@/pages/dashboard/DashboardPage";

export const router = createBrowserRouter([
  {
    element: <DashboardLayout />,
    children: [
      {
        path: "/",
        Component: DashboardPage,
      },
      {
        path: "/community",
        Component: CommunityTextChannelPage,
      }
    ],
  },
]);
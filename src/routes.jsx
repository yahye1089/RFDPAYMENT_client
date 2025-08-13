import {
  HomeIcon,
  UserCircleIcon,
  ReceiptPercentIcon,
  CubeIcon,
  ChartBarIcon,
  UsersIcon,
  DocumentCheckIcon
} from "@heroicons/react/24/solid";
import { Home, Profile, Transactions, Notifications, Projects, AdminProjects, AdminTransactions, AdminUsers, Reports } from "@/pages/dashboard";
import AdminHome from "./pages/dashboard/AdminHome";

const icon = {
  className: "w-5 h-5 text-inherit",
};

export const userRoutes = [
  {
    layout: "dashboard",
    pages: [
     {
        icon: <HomeIcon {...icon} />,
        name: "dashboard",
        path: "home",  // User dashboard home
        element: <Home />,
      },
     
      {
        icon: <ReceiptPercentIcon {...icon} />,
        name: "My Donations",
        path: "donations",
        element: <Transactions />,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "profile",
        path: "profile",
        element: <Profile />,
      },
    ],
  },
];

export const adminRoutes = [
  {
    layout: "dashboard",
    pages: [
     {
        icon: <HomeIcon {...icon} />,
        name: "dashboard",
        path: "home",  // Admin dashboard home
        element: <AdminHome />,
      },
      {
        icon: <CubeIcon {...icon} />,
        name: "Manage Projects",
        path: "projects",
        element: <AdminProjects />,
      },
      {
        icon: <ChartBarIcon {...icon} />,
        name: "Donation Stats",
        path: "stats",
        element: <AdminTransactions />,
      },
      // {
      //   icon: <UsersIcon {...icon} />,
      //   name: "Manage Users",
      //   path: "users",
      //   element: <AdminUsers />,
      // },
       {
        icon: <DocumentCheckIcon {...icon} />,
        name: "Reports",
        path: "reports",
        element: <Reports />,
      },
      {
        icon: <UserCircleIcon {...icon} />,
        name: "profile",
        path: "profile",
        element: <Profile />,
      },
    ],
  },
];

// In your frontend, use this to determine which routes to show based on userType
export const getRoutes = (userType) => {
  return userType === 'admin' ? adminRoutes : userRoutes;
};
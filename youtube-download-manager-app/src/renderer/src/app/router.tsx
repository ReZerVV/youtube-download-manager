import { createHashRouter } from "react-router-dom";
import { AppLayout } from "@/widgets";
import { DownloadPage } from "@/pages/downloads";
import { HomePage } from "@/pages/home";
import { VideoPage } from "@/pages/video";
import { SettingsPage } from "@/pages/settings";

export const router = createHashRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "/downloads",
        element: <DownloadPage />,
      },
      {
        path: "/video/:id",
        element: <VideoPage />,
      },
      {
        path: "/settings",
        element: <SettingsPage />,
      },
    ],
  },
]);

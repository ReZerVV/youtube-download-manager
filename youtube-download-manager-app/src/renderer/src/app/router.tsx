import { createHashRouter } from "react-router-dom";
import { App } from "./App";
import { DownloadPage } from "@/pages/downloads";
import { HomePage } from "@/pages/home";
import { VideoPage } from "@/pages/video";

export const router = createHashRouter([
  {
    path: "/",
    element: <App />,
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
    ],
  },
]);

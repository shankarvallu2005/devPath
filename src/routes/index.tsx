import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { DashboardPage } from "@/pages/DashboardPage";
import { RoadmapPage } from "@/pages/RoadmapPage";
import { StageDetailPage } from "@/pages/StageDetailPage";
import { TopicsPage } from "@/pages/TopicsPage";
import { TopicDetailPage } from "@/pages/TopicDetailPage";
import { PlannerPage } from "@/pages/PlannerPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { DsaPage } from "@/pages/DsaPage";
import { NotesPage } from "@/pages/NotesPage";
import { InterviewPrepPage } from "@/pages/InterviewPrepPage";
import { AnalyticsPage } from "@/pages/AnalyticsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { LoginPage } from "@/pages/LoginPage";
import { AccessDeniedPage } from "@/pages/AccessDeniedPage";
import { ProtectedRoute, PublicOnlyRoute } from "@/components/auth/ProtectedRoute";

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: "/login", element: <LoginPage /> },
    ],
  },
  {
    path: "/access-denied",
    element: <AccessDeniedPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/",
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "roadmap", element: <RoadmapPage /> },
          { path: "roadmap/:stageId", element: <StageDetailPage /> },
          { path: "topics", element: <TopicsPage /> },
          { path: "topics/:topicId", element: <TopicDetailPage /> },
          { path: "planner", element: <PlannerPage /> },
          { path: "projects", element: <ProjectsPage /> },
          { path: "dsa", element: <DsaPage /> },
          { path: "notes", element: <NotesPage /> },
          { path: "interview", element: <InterviewPrepPage /> },
          { path: "analytics", element: <AnalyticsPage /> },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

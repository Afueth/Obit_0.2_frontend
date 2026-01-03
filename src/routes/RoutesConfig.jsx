// Project Smart Obit for Malayala Manorama Co LTD
// Developed  Afueth Thomas
// Start Date : 2024-10-07

import {lazy} from 'react';
import ProtectedRoute from './ProtectedRoutes.jsx';

const LoginPage = lazy(() => import('../pages/LoginPage.jsx'));

const DashboardIndex = lazy(() => import('../layout/dashboard.jsx'));
const Home = lazy(() => import('../pages/Home.jsx'));
const NewStory = lazy(() => import('../pages/New_story.jsx'));
const MyStory = lazy(() => import('../pages/My_stories.jsx'));
const AllStories = lazy(() => import('../pages/All_stories.jsx'));
const AnniversaryStories = lazy(() => import('../pages/Anniversary_stories.jsx'));
const ApproveStories = lazy(() => import('../pages/Approve_stories.jsx'));
const PendingPhotos = lazy(() => import('../pages/Pending_photos.jsx'));
const ArchiveStories  = lazy(()=> import('../pages/Archived_stories.jsx'));
const ArchiveManager = lazy(() => import('../pages/Archive_management.jsx'));
const Manage_positions = lazy(() => import('../pages/Manage_position.jsx'));
const PageFlow = lazy(() => import('../pages/Page_flow.jsx'));
const Units = lazy(() => import('../pages/Units.jsx'));
const Bureau = lazy(() => import('../pages/Bureau.jsx'));
const Users = lazy(() => import('../pages/Users.jsx'));
const RolesManager = lazy(() => import('../pages/Roles_manager.jsx'));
const AppSettings = lazy(() => import('../pages/App_settings.jsx'));
const ScribusManager = lazy(() => import('../pages/Scribus_manager.jsx'));
const BG_Remover = lazy(() => import('../pages/AI_Bg_remover.jsx'));
const Image_Enhancer = lazy(() => import('../pages/AI_image_enhance.jsx'));
const Mail_server= lazy(() => import('../pages/Mail_server.jsx'));
const Story_logs = lazy(() => import('../pages/StoryAuditLogs.jsx'));
const System_logs = lazy(() => import('../pages/SystemAuditLogs.jsx'));
const Places = lazy(()=>import("../pages/Places.jsx"))
const Error = lazy(()=>import('@/utils/Error/Error.jsx'))
const PagePreview = lazy(() => import('../pages/PagePreview.jsx'));
const Advertisements = lazy(() => import('../pages/Advertisement.jsx'));
const UpdateStory = lazy(() => import('../pages/Update_Story.jsx'));
const NeighborConfig = lazy(() => import('../pages/NeighborConfig.jsx'));
const PageFlowRules = lazy(() => import('../pages/Page_flow_rules.jsx'));
const OKFlowRules = lazy(() => import('../pages/OK_flow_rules.jsx'));

export const routesConfig = [
    {
        path: '/',
        element: <LoginPage />,
    },
    {
        path: '/Error',
        element: <Error />,
    },
    {
        path: '/dashboard',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Home />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/my_stories',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <MyStory />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/all_stories',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <AllStories />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/anniversary_stories',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <AnniversaryStories />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/story_approval',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <ApproveStories />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/pending_photos',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <PendingPhotos />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/archive_stories',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <ArchiveStories />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/archive_management',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <ArchiveManager />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/position_management',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Manage_positions />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/new_stories',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <NewStory />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/page_flow',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <PageFlow />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/page_preview',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <PagePreview />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/advertisements',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Advertisements />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/page_flow_rules',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <PageFlowRules />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/ok_flow_rules',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <OKFlowRules />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/manage_units',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Units />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/manage_bureau',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Bureau />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/manage_users',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Users />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/roles_permissions',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <RolesManager />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/app_settings',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <AppSettings />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/scribus_manager',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <ScribusManager />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/dak_enhancer',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Image_Enhancer />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/dak_bg_remover',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <BG_Remover />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/mail_server',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Mail_server />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/neighbor_config',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <NeighborConfig />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/story_logs',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Story_logs />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/system_logs',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <System_logs />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/place',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <Places/>
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
    {
        path: '/update_story/:id',
        element: (
            <ProtectedRoute>
                <DashboardIndex>
                    <UpdateStory />
                </DashboardIndex>
            </ProtectedRoute>
        ),
    },
];
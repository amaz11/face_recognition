import { createBrowserRouter } from "react-router-dom";
import Home from "../pages/Home";
import LoginPage from "../pages/LoginPage";
import PageLayout from "../layout/PageLayout";
import PSCExam from "../pages/PSCExam";
import AdminAuthHOC from "../utils/hoc/AdminAuth";
import Exams from "../pages/Exams/Exams";
import ExamTypes from "../pages/ExamTypes/ExamTypes";
import ExamLogs from "../pages/ExamLogs/ExamLogs";
import Students from "../pages/Students/Students";
import AllStudents from "../pages/Students/AllStudents";
import StudentExams from "../pages/Students/StudentExams";
import Teachers from "../pages/teachers/Teachers";
import HallRoom from "../pages/hallroom/HallRoom";
import SeatPlan from "../pages/seatPlan/SeatPlan";
import CreateSeatPlan from "../pages/seatPlan/CreateSeatPlan";
import EditSeatPlan from "../pages/seatPlan/EditSeatPlan";
import Attendance from "../pages/Attendance/Attendance";
import Settings from "../pages/Settings/Settings";
import ApplyPage from "../pages/Apply/ApplyPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AdminAuthHOC>
        <PageLayout />
      </AdminAuthHOC>
    ),
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/exam-types",
        element: <ExamTypes />,
      },
      {
        path: "/exams",
        element: <Exams />,
      },
      {
        path: "/exam-logs",
        element: <ExamLogs />,
      },
      {
        path: "/psc-exam",
        element: <PSCExam />,
      },
      {
        path: "/students/:examId/:exam",
        element: <Students />,
      },
      {
        path: "/all-students",
        element: <AllStudents />,
      },
      {
        path: "/all-students/:studentId",
        element: <StudentExams />,
      },
      {
        path: "/seat-plan/:examId/:exam",
        element: <SeatPlan />,
      },
      {
        path: "/seat-plan/:examId/:exam/create",
        element: <CreateSeatPlan />,
      },
      {
        path: "/seat-plan/:examId/:exam/edit/:examLogId/:roomId",
        element: <EditSeatPlan />,
      },
      {
        path: "/attendance/:examId/:exam",
        element: <Attendance />,
      },
      {
        path: "/teachers",
        element: <Teachers />,
      },
      {
        path: "/exam-hall",
        element: <HallRoom />,
      },
      {
        path: "/settings",
        element: <Settings />,
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/apply/:token",
    element: <ApplyPage />,
  },
]);

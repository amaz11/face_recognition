import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Avatar,
  Dialog,
  DialogContent,
  DialogTitle,
  MenuItem,
  Tab,
  Tabs,
  TextField,
} from "@mui/material";
import MaterialsTable from "../../Components/table/materialTable/MaterialTable";
import PageHeader from "../../Components/PageHeader";
import StatusBadge from "../../Components/StatusBadge";
import { useGetDataQuery } from "../../service/endpoint";
import {
  AttendanceStatus,
  formatMatch,
  formatTime,
  photoUrl,
} from "../../utils/attendance";

type Room = { id: number; roomNo: string; hallName: string };
type Student = {
  id: number;
  studentId: number;
  name: string;
  room: Room | null;
  status: AttendanceStatus;
  method: "ONE_TO_N" | "ONE_TO_ONE" | "MANUAL" | null;
  similarityPercentage: number | null;
  recognizedAt: string | null;
  invigilator: string | null;
  registeredPhoto: string | null;
  capturedPhoto: string | null;
  proxyPhoto: string | null;
};
type Session = {
  id: number;
  exam_year: string;
  exam_date: string | null;
  exam_start: string | null;
  exam_end: string | null;
};

const TABS: { label: string; statuses: AttendanceStatus[] }[] = [
  { label: "Recognized", statuses: ["recognized", "manual", "recorded"] },
  { label: "Not Recognized", statuses: ["not_recognized"] },
  { label: "Proxy Reported", statuses: ["proxy"] },
];

const METHOD_LABEL = {
  ONE_TO_N: "Room scan (1:N)",
  ONE_TO_ONE: "Single student (1:1)",
  MANUAL: "Manual",
};

const sessionLabel = (s: Session) =>
  [s.exam_date ?? s.exam_year, s.exam_start && s.exam_end && `${s.exam_start} - ${s.exam_end}`]
    .filter(Boolean)
    .join(", ");

const roomLabel = (room: Room | null) =>
  room ? `${room.hallName}, Room ${room.roomNo}` : "Not seated";

const Photo = ({ label, path }: { label: string; path: string | null }) => {
  const [broken, setBroken] = useState(false);
  return (
    <figure className="flex-1 min-w-[180px]">
      <figcaption className="mb-2 text-sm font-semibold text-slate-600">{label}</figcaption>
      {path && !broken ? (
        <img
          src={photoUrl(path)}
          alt={label}
          onError={() => setBroken(true)}
          className="object-contain w-full rounded-2xl h-72 bg-slate-100"
        />
      ) : (
        <div className="flex items-center justify-center text-sm rounded-2xl h-72 bg-slate-100 text-slate-500">
          {path ? "Photo could not be loaded" : "No photo"}
        </div>
      )}
    </figure>
  );
};

const Attendance = () => {
  const { examId } = useParams();
  const [pickedSession, setPickedSession] = useState<number | null>(null);
  const [roomId, setRoomId] = useState<number | "all">("all");
  const [tab, setTab] = useState(0);
  const [openStudent, setOpenStudent] = useState<Student | null>(null);

  const sessionsQuery = useGetDataQuery({
    endpoint: `admin/attendance/sessions/${examId}`,
    tags: ["attendance"],
  });
  const sessions: Session[] = sessionsQuery.data?.data ?? [];
  // Picks from another exam are ignored when the route changes.
  const session = sessions.find((s) => s.id === pickedSession) ?? sessions[0];

  return (
    <div className="space-y-6">
      {sessionsQuery.isError ? (
        <p className="text-sm text-red-600">Could not load the exam dates.</p>
      ) : !sessionsQuery.isLoading && !session ? (
        <p className="text-sm text-slate-500">This exam has no exam dates yet.</p>
      ) : session ? (
        <SessionAttendance
          key={session.id}
          session={session}
          sessions={sessions}
          onSession={(id) => {
            setPickedSession(id);
            setRoomId("all");
          }}
          roomId={roomId}
          onRoom={setRoomId}
          tab={tab}
          onTab={setTab}
          onOpen={setOpenStudent}
        />
      ) : (
        <p className="text-sm text-slate-500">Loading...</p>
      )}

      <Dialog open={!!openStudent} onClose={() => setOpenStudent(null)} maxWidth="md" fullWidth>
        {openStudent && (
          <>
            <DialogTitle>
              {openStudent.name} (ID: {openStudent.studentId})
            </DialogTitle>
            <DialogContent>
              <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-slate-600">
                <StatusBadge status={openStudent.status} />
                {openStudent.method && <span>{METHOD_LABEL[openStudent.method]}</span>}
                {openStudent.similarityPercentage !== null && (
                  <span>Match {formatMatch(openStudent.similarityPercentage)}</span>
                )}
                {openStudent.recognizedAt && <span>{formatTime(openStudent.recognizedAt)}</span>}
                {openStudent.invigilator && <span>By {openStudent.invigilator}</span>}
              </div>
              <div className="flex flex-wrap gap-4">
                <Photo label="Registered photo" path={openStudent.registeredPhoto} />
                <Photo label="Captured at exam" path={openStudent.capturedPhoto} />
                {openStudent.proxyPhoto && (
                  <Photo label="Proxy report photo" path={openStudent.proxyPhoto} />
                )}
              </div>
              <div className="flex justify-end mt-6">
                <button type="button" className="px-6 btn-gray" onClick={() => setOpenStudent(null)}>
                  Close
                </button>
              </div>
            </DialogContent>
          </>
        )}
      </Dialog>
    </div>
  );
};

type SessionAttendanceProps = {
  session: Session;
  sessions: Session[];
  onSession: (id: number) => void;
  roomId: number | "all";
  onRoom: (id: number | "all") => void;
  tab: number;
  onTab: (tab: number) => void;
  onOpen: (student: Student) => void;
};

const SessionAttendance = ({
  session,
  sessions,
  onSession,
  roomId,
  onRoom,
  tab,
  onTab,
  onOpen,
}: SessionAttendanceProps) => {
  const endpoint = `admin/attendance/${session.id}`;
  // Attendance changes during the exam, so never show a cached copy on opening.
  const { data, isLoading, isFetching, isError, refetch } = useGetDataQuery(
    { endpoint, tags: ["attendance"] },
    { refetchOnMountOrArgChange: true }
  );
  const rooms: Room[] = data?.data?.rooms ?? [];
  const activeRoom = rooms.some((r) => r.id === roomId) ? roomId : "all";

  const students = useMemo<Student[]>(
    () =>
      (data?.data?.students ?? []).filter(
        (s: Student) => activeRoom === "all" || s.room?.id === activeRoom
      ),
    [data, activeRoom]
  );
  const count = (...statuses: AttendanceStatus[]) =>
    students.filter((s) => statuses.includes(s.status)).length;
  const rows = useMemo(
    () => students.filter((s) => TABS[tab].statuses.includes(s.status)),
    [students, tab]
  );
  const stat = (value: number) => (data ? `${value}` : "--");

  const columns = [
    {
      id: "photo",
      header: "Photo",
      size: 70,
      enableSorting: false,
      enableColumnFilter: false,
      Cell: ({ row }: { row: { original: Student } }) => (
        <Avatar
          src={photoUrl(row.original.registeredPhoto)}
          alt=""
          slotProps={{ img: { loading: "lazy" } }}
        />
      ),
    },
    {
      accessorKey: "name",
      header: "Student",
      Cell: ({ row }: { row: { original: Student } }) => (
        <button
          type="button"
          className="text-left text-indigo-600 hover:underline"
          onClick={() => onOpen(row.original)}
        >
          {row.original.name}
        </button>
      ),
    },
    { accessorKey: "studentId", header: "ID", size: 80 },
    { id: "room", header: "Room", accessorFn: (row: Student) => roomLabel(row.room) },
    {
      accessorKey: "status",
      header: "Status",
      Cell: ({ row }: { row: { original: Student } }) => (
        <StatusBadge status={row.original.status} />
      ),
    },
    {
      accessorKey: "similarityPercentage",
      header: "Match %",
      size: 100,
      Cell: ({ row }: { row: { original: Student } }) => (
        <span>{formatMatch(row.original.similarityPercentage)}</span>
      ),
    },
    {
      accessorKey: "recognizedAt",
      header: "Time",
      Cell: ({ row }: { row: { original: Student } }) => (
        <span>{formatTime(row.original.recognizedAt)}</span>
      ),
    },
    {
      id: "invigilator",
      header: "Invigilator",
      accessorFn: (row: Student) => row.invigilator ?? "--",
    },
  ];

  return (
    <>
      <PageHeader
        title="Attendance"
        description="Who was recognized, who was not, and the photos taken in the exam room."
        actions={
          <>
            <TextField
              select
              size="small"
              label="Exam date"
              value={session.id}
              onChange={(e) => onSession(Number(e.target.value))}
              sx={{ minWidth: 220 }}
            >
              {sessions.map((s) => (
                <MenuItem key={s.id} value={s.id}>
                  {sessionLabel(s)}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              select
              size="small"
              label="Room"
              value={activeRoom}
              onChange={(e) =>
                onRoom(e.target.value === "all" ? "all" : Number(e.target.value))
              }
              sx={{ minWidth: 200 }}
            >
              <MenuItem value="all">All rooms</MenuItem>
              {rooms.map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  {roomLabel(r)}
                </MenuItem>
              ))}
            </TextField>
          </>
        }
        stats={[
          { label: "Recognized", value: stat(count(...TABS[0].statuses)), badge: `of ${stat(students.length)} students` },
          { label: "Manual", value: stat(count("manual")), badge: "Included in recognized" },
          { label: "Not recognized", value: stat(count("not_recognized")) },
          { label: "Proxy reported", value: stat(count("proxy")) },
        ]}
      />
      <section className="p-4 bg-white border shadow-lg rounded-3xl border-slate-100 md:p-6 shadow-slate-200/60">
        {isError ? (
          <div className="space-y-3">
            <p className="text-sm text-red-600">Could not load attendance.</p>
            <button type="button" className="px-6 btn-gray" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        ) : (
          <>
            <Tabs value={tab} onChange={(_, value) => onTab(value)} aria-label="Attendance status">
              {TABS.map((t) => (
                <Tab key={t.label} label={`${t.label} (${stat(count(...t.statuses))})`} />
              ))}
            </Tabs>
            <div className="mt-4">
              <MaterialsTable
                data={rows}
                columns={columns}
                isLoading={isLoading}
                isFetching={isFetching}
                endpoint={endpoint}
                tags={["attendance"]}
                refetch={refetch}
                enableRowActions={false}
                seeDetails={false}
              />
            </div>
          </>
        )}
      </section>
    </>
  );
};

export default Attendance;

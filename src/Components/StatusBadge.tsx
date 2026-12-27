import {
  AttendanceStatus,
  STATUS_LABEL,
  STATUS_STYLE,
} from "../utils/attendance";

const StatusBadge = ({ status }: { status: AttendanceStatus }) => (
  <span
    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}
  >
    {STATUS_LABEL[status]}
  </span>
);

export default StatusBadge;

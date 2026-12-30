import { Link, useParams } from 'react-router-dom';
import MaterialsTable from '../../Components/table/materialTable/MaterialTable'
import { useGetDataQuery } from '../../service/endpoint';
import PageHeader from '../../Components/PageHeader';
import StatusBadge from '../../Components/StatusBadge';
import Photo from '../../Components/Photo';
import { formatMatch } from '../../utils/attendance';

const orNA = (value: unknown) => (value === null || value === undefined || value === "" ? "N/A" : `${value}`)
const orTBA = (value: unknown) => (value === null || value === undefined || value === "" ? "TBA" : `${value}`)

type RegistrationData = {
    photos: { pose: "FRONT" | "LEFT" | "RIGHT", image: string }[]
    document: { image: string, type: string | null, name: string | null, cardNo: string | null, matchPercent: number } | null
}

const POSES = [
    { pose: "FRONT", label: "Front face" },
    { pose: "LEFT", label: "Left face" },
    { pose: "RIGHT", label: "Right face" },
]

const RegistrationPhotos = ({ registration }: { registration: RegistrationData }) => {
    const { photos, document } = registration
    return (
        <section className='rounded-3xl border border-slate-100 bg-white p-4 md:p-6 shadow-lg shadow-slate-200/60'>
            <h2 className='mb-4 font-semibold text-2xl'>Registration Photos</h2>
            {photos.length === 0 && !document ? (
                <p className='text-sm text-slate-500'>This student has not registered a face or document yet.</p>
            ) : (
                <>
                    <div className='flex flex-wrap gap-4'>
                        {POSES.flatMap(({ pose, label }) => {
                            const matches = photos.filter((p) => p.pose === pose)
                            return matches.length
                                ? matches.map((p) => <Photo key={p.image} label={label} path={p.image} />)
                                : [<Photo key={pose} label={label} path={null} />]
                        })}
                        <Photo label="ID document" path={document?.image} />
                    </div>
                    {document && (
                        <dl className='mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-slate-600'>
                            {[
                                ["Document type", orNA(document.type)],
                                ["Name on document", orNA(document.name)],
                                ["Document number", orNA(document.cardNo)],
                                ["Face match with document", formatMatch(document.matchPercent)],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className='inline font-semibold'>{label}: </dt>
                                    <dd className='inline'>{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </>
            )}
        </section>
    )
}

const StudentExams = () => {
    const { studentId } = useParams()
    const endpoint = `admin/students/${studentId}/exams`
    const { data, isLoading, isFetching, isError, refetch } = useGetDataQuery({ endpoint, tags: ['student-exams'] })
    const student = data?.data?.student;
    const exams = data?.data?.exams ?? [];
    const registration: RegistrationData | undefined = data?.data?.registration;

    const columns = [
        {
            accessorKey: "examName",
            header: 'Exam Name',
        },
        {
            accessorKey: "examType",
            header: 'Type',
        },
        {
            accessorKey: "examYear",
            header: 'Year',
        },
        {
            accessorKey: "examDate",
            header: 'Date',
            Cell: ({ row }: { row: any }) => <span>{orTBA(row.original.examDate)}</span>
        },
        {
            id: "time",
            header: 'Time',
            accessorFn: (row: any) => row.examStart && row.examEnd ? `${row.examStart} - ${row.examEnd}` : "",
            Cell: ({ row }: { row: any }) => {
                const { examStart, examEnd } = row.original
                return <span>{examStart && examEnd ? `${examStart} - ${examEnd}` : orTBA(examStart ?? examEnd)}</span>
            }
        },
        {
            accessorKey: "rollNo",
            header: 'Roll No.',
            Cell: ({ row }: { row: any }) => <span>{orNA(row.original.rollNo)}</span>
        },
        {
            accessorKey: "registerNo",
            header: 'Register No.',
            Cell: ({ row }: { row: any }) => <span>{orNA(row.original.registerNo)}</span>
        },
        {
            id: "seatPlan",
            header: 'Seat Plan',
            accessorFn: (row: any) => row.seatPlan ? `${row.seatPlan.hallName} ${row.seatPlan.roomNo}` : "",
            Cell: ({ row }: { row: any }) => {
                const seatPlan = row.original.seatPlan
                return <span>{seatPlan ? `${seatPlan.hallName}, Room ${seatPlan.roomNo}` : "Not assigned"}</span>
            }
        },
        {
            id: "attendance",
            header: 'Attendance',
            accessorFn: (row: any) => row.attendance?.status ?? "",
            Cell: ({ row }: { row: any }) => {
                const attendance = row.original.attendance
                if (!attendance) return <span>N/A</span>
                return <span className='inline-flex items-center gap-2'>
                    <StatusBadge status={attendance.status} />
                    {attendance.similarityPercentage !== null && formatMatch(attendance.similarityPercentage)}
                </span>
            }
        },
    ];

    const tableObject = {
        renderTopToolbarCustomActions: () => {
            return <div className='mb-5 ml-4'>
                <h1 className='mt-5 font-semibold text-2xl'>
                    Applied Exams
                </h1>
            </div>
        },
    }

    return (
        <div className='space-y-6'>
            <PageHeader
                title={student?.name ?? "Student"}
                description={student ? `${student.email} | ${student.phone}` : "Exams this student has applied for."}
                actions={student ? (
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${student.registretionDone ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        Registered: {student.registretionDone ? "Yes" : "No"}
                    </span>
                ) : undefined}
                stats={[
                    {
                        label: "Exams Applied",
                        value: isLoading ? "--" : `${exams.length}`,
                        badge: `Student ID: ${studentId}`,
                    },
                ]}
            />
            {registration && <RegistrationPhotos registration={registration} />}
            <section className='rounded-3xl border border-slate-100 bg-white p-4 md:p-6 shadow-lg shadow-slate-200/60'>
                {isError ? (
                    <p className='text-sm text-red-600'>Could not load this student's exams.</p>
                ) : !isLoading && exams.length === 0 ? (
                    <p className='text-sm text-slate-500'>No exams applied.</p>
                ) : (
                    <MaterialsTable tableObject={tableObject} data={exams} columns={columns}
                        isLoading={isLoading} isFetching={isFetching} endpoint={endpoint} tags={["student-exams"]} refetch={refetch} seeDetails={false} />
                )}
                <div className='mt-4'>
                    <Link to="/all-students" className='text-sm text-indigo-600 hover:underline'>Back to all students</Link>
                </div>
            </section>
        </div>
    )
}

export default StudentExams

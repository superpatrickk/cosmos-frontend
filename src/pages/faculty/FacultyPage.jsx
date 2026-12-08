import { useEffect, useState } from "react";
import TopBar from "../../components/layout/TopBar";
import StatusBadge from "../../components/common/StatusBadge";
import FacultyModal from "../../components/faculty/FacultyModal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { facultyService } from "../../api/services/facultyService";
import { courseService } from "../../api/services/courseService";
import { Eye, Pencil, Trash2, Filter, ChevronLeft, ChevronRight } from "lucide-react";

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

const normalizeFaculty = (member) => ({
  ...member,
  email: member.email || "",
  type: ({
    Core: "Full Time Faculty Core",
    Allied: "Full Time Faculty Allied",
    "Part-time": "Part Time Faculty Core",
    "GEED (Full-time)": "Full Time Faculty Core",
    "GEED (Part-time)": "Part Time Faculty Core",
    "FULL TIME FACULTY CORE": "Full Time Faculty Core",
    "FULL TIME FACULTY ALLIED": "Full Time Faculty Allied",
    "PART TIME FACULTY CORE": "Part Time Faculty Core",
    "PART TIME FACULTY ALLIED": "Part Time Faculty Allied",
    "FULL TIME PART TIME FACULTY CORE": "Full Time Part time Faculty Core",
    "FULL TIME PART TIME FACULTY ALLIED": "Full Time Part time Faculty Allied",
  })[member.type] || member.type || "",
  programs: member.programs?.length
    ? member.programs
    : (member.department || "").split(",").map((program) => program.trim()).filter(Boolean),
});

const FacultyPage = () => {
  const [faculty, setFaculty]           = useState([]);
  const [programs, setPrograms]         = useState([]);
  const [programsLoading, setProgramsLoading] = useState(true);
  const [programsError, setProgramsError] = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [search, setSearch]             = useState("");
  const [filterStatus, setFilterStatus] = useState("All Statuses");
  const [filterProgram, setFilterProgram] = useState("All Programs");
  const [showFilter, setShowFilter] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);
  const [modalOpen, setModalOpen]       = useState(false);
  const [modalMode, setModalMode]       = useState("add"); // "add" | "edit" | "view"
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [confirmOpen, setConfirmOpen]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [actionError, setActionError] = useState(null);

  const fetchFaculty = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await facultyService.getAll();
      const data = response?.data ?? response;
        setFaculty(Array.isArray(data)
          ? data.map(normalizeFaculty).sort((a, b) => Number(b.id) - Number(a.id))
          : []);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to load faculty members.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  useEffect(() => {
    let active = true;
    const fetchPrograms = async () => {
      setProgramsLoading(true);
      setProgramsError(null);
      try {
        const response = await courseService.getAll();
        const data = response?.data ?? response;
        if (active) {
          setPrograms(Array.isArray(data)
            ? data.filter((course) => course.status?.toLowerCase() === "active")
            : []);
        }
      } catch (err) {
        if (active) setProgramsError(err?.response?.data?.message || err?.message || "Failed to load programs.");
      } finally {
        if (active) setProgramsLoading(false);
      }
    };
    fetchPrograms();
    return () => { active = false; };
  }, []);

  const handleAdd = () => {
    setSelectedFaculty(null);
    setModalMode("add");
    setModalOpen(true);
  };

  const handleView = (member) => {
    setSelectedFaculty(member);
    setModalMode("view");
    setModalOpen(true);
  };

  const handleEdit = (member) => {
    setSelectedFaculty(member);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleDeleteClick = (member) => {
    setDeleteTarget(member);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    setActionError(null);
    try {
      await facultyService.delete(deleteTarget.id);
      setFaculty((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      setCurrentPage(1);
      setConfirmOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      setActionError(err?.response?.data?.message || err?.message || "Failed to delete faculty member.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleModalSubmit = async (formData) => {
    setActionError(null);
    const response = modalMode === "add"
      ? await facultyService.create(formData)
      : await facultyService.update(selectedFaculty.id, formData);
    const savedFaculty = normalizeFaculty(response?.data ?? response);
    setFaculty((prev) => modalMode === "add"
      ? [savedFaculty, ...prev]
      : prev.map((member) => member.id === selectedFaculty.id ? savedFaculty : member)
    );
    if (modalMode === "add") setCurrentPage(1);
    setModalOpen(false);
  };

  const statusOptions = [...new Set(faculty.map((member) => member.status).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const filtered = faculty.filter((member) => {
    const query = search.toLowerCase();
    const matchesSearch = [member.name, member.programs.join(" "), member.email]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const matchesStatus = filterStatus === "All Statuses" || member.status === filterStatus;
    const matchesProgram = filterProgram === "All Programs" || member.programs.includes(filterProgram);
    return matchesSearch && matchesStatus && matchesProgram;
  });
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getInitials = (name) =>
    name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <>
      <TopBar
        title="Faculty Members"
        subtitle="Manage and monitor classroom occupancy"
        onAddNew={handleAdd}
        addNewLabel="Add Faculty"
        search={search}
        onSearch={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
      />

      <div className="p-4 sm:p-6">
        {actionError && (
          <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {actionError}
          </p>
        )}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-[0_10px_25px_rgba(15,23,42,0.05)]">

          {/* Table Header */}
          <div className="flex items-center justify-between border-b border-white/40 px-6 py-4">
            <h2 className="text-base font-bold text-gray-800">
              Faculty Management
            </h2>
            <div className="relative">
              <button
                onClick={() => setShowFilter((visible) => !visible)}
                aria-expanded={showFilter}
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                  showFilter || filterStatus !== "All Statuses" || filterProgram !== "All Programs"
                    ? "border-pup-maroon bg-red-50 text-pup-maroon"
                    : "border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Filter size={14} />
                Filter
              </button>
              {showFilter && (
                <div className="absolute right-0 z-10 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-3 shadow-lg">
                  <label htmlFor="faculty-status-filter" className="mb-1 block text-xs font-semibold uppercase text-gray-400">
                    Status
                  </label>
                  <select
                    id="faculty-status-filter"
                    value={filterStatus}
                    onChange={(event) => {
                      setFilterStatus(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="mb-3 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700"
                  >
                    <option>All Statuses</option>
                    {statusOptions.map((status) => <option key={status}>{status}</option>)}
                  </select>
                  <label htmlFor="faculty-program-filter" className="mb-1 block text-xs font-semibold uppercase text-gray-400">
                    Program
                  </label>
                  <select
                    id="faculty-program-filter"
                    value={filterProgram}
                    onChange={(event) => {
                      setFilterProgram(event.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700"
                  >
                    <option>All Programs</option>
                    {programs.map((program) => <option key={program.id} value={program.code}>{program.code}</option>)}
                  </select>
                  {programsError && <p className="mt-1 text-xs text-red-500">{programsError}</p>}
                </div>
              )}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                  <th className="text-left px-6 py-3 font-semibold">Name</th>
                  <th className="text-left px-6 py-3 font-semibold">Type</th>
                  <th className="text-left px-6 py-3 font-semibold">Program</th>
                  <th className="text-left px-6 py-3 font-semibold">Email</th>
                  <th className="text-left px-6 py-3 font-semibold">Status</th>
                  <th className="text-left px-6 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  [...Array(4)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-50 animate-pulse">
                      {[...Array(6)].map((_, j) => (
                        <td key={j} className="px-6 py-4">
                          <div className="h-4 bg-gray-100 rounded w-24" />
                        </td>
                      ))}
                    </tr>
                  ))
                )}

                {!loading && error && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-red-400">
                      {error}
                    </td>
                  </tr>
                )}

                {!loading && !error && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-400">
                      No faculty members found.
                    </td>
                  </tr>
                )}

                {!loading && !error && paginated.map((member) => (
                  <tr
                    key={member.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-pup-maroon/10 text-pup-maroon flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {getInitials(member.name)}
                        </div>
                        <span className="font-medium text-gray-800">
                          {member.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{member.type || "—"}</td>
                    <td className="px-6 py-4 text-gray-600">{member.programs?.join(", ") || "—"}</td>
                    <td className="px-6 py-4 text-gray-600">{member.email || "—"}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={member.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleView(member)}
                          className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleEdit(member)}
                          className="p-1.5 text-gray-400 hover:text-pup-maroon hover:bg-red-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(member)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-sm font-medium text-gray-700">
              Total faculty: {faculty.length}
            </p>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <p className="text-xs text-gray-400">
                Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filtered.length)} of{" "}
                {filtered.length} faculty members
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor="faculty-page-size" className="whitespace-nowrap text-xs text-gray-500">
                  Rows per page
                </label>
                <select
                  id="faculty-page-size"
                  value={pageSize}
                  onChange={(event) => {
                    setPageSize(Number(event.target.value));
                    setCurrentPage(1);
                  }}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
              </div>
              {!loading && !error && filtered.length > pageSize && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                    className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  {[...Array(totalPages)].map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentPage(index + 1)}
                      aria-current={currentPage === index + 1 ? "page" : undefined}
                      className={`hidden h-8 w-8 items-center justify-center rounded-lg border text-xs transition-colors sm:inline-flex ${
                        currentPage === index + 1
                          ? "border-pup-maroon bg-pup-maroon text-white"
                          : "border-gray-200 text-gray-600 hover:bg-gray-50"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                    className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add / Edit / View Modal */}
      <FacultyModal
        open={modalOpen}
        mode={modalMode}
        data={selectedFaculty}
        programs={programs}
        programsLoading={programsLoading}
        programsError={programsError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete Faculty Member"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmStyle="danger"
        loading={deleteLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};

export default FacultyPage;
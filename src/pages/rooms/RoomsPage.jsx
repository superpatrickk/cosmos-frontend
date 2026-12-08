import { useEffect, useState, useMemo } from "react";
import TopBar from "../../components/layout/TopBar";
import StatusBadge from "../../components/common/StatusBadge";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import RoomModal from "../../components/rooms/RoomModal";
import RoomViewModal from "../../components/rooms/RoomViewModal";
// Rooms import modal removed per request
import { roomService } from "../../api/services/roomService";
import {
  DoorOpen, Users, Building2, Wrench,
  Filter, ChevronLeft, ChevronRight,
  Eye, Pencil, Trash2, Download,
} from "lucide-react";
const BUILDINGS    = ["All Buildings", "Main Building", "Academic Building", "Science Building", "Engineering Building", "Business Building"];
const STATUS_LIST  = ["All Status", "Available", "Occupied", "Maintenance"];
const PAGE_SIZE_OPTIONS = [5, 10, 20, 50];

// amenities removed from backend — no normalization needed
// ──────────────────────────────────────────────────────────────────────────────

const RoomsPage = () => {
  const [rooms, setRooms]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [search, setSearch]             = useState("");
  // type filter removed (backend no longer provides `type`)
  const [filterBuilding, setFilterBuilding] = useState("All Buildings");
  const [filterStatus, setFilterStatus] = useState("All Status");
  const [showFilter, setShowFilter]     = useState(false);
  const [currentPage, setCurrentPage]   = useState(1);
  const [pageSize, setPageSize]         = useState(PAGE_SIZE_OPTIONS[0]);
  const [modalOpen, setModalOpen]       = useState(false);
  const [viewOpen, setViewOpen]         = useState(false);
  const [modalMode, setModalMode]       = useState("add");
  const [selected, setSelected]         = useState(null);
  const [confirmOpen, setConfirmOpen]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchRooms = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await roomService.getAll({
        search,
        building: filterBuilding === "All Buildings" ? "" : filterBuilding,
        status: filterStatus === "All Status" ? "" : filterStatus,
      });
      setRooms(res.data ?? []);
    } catch {
      setError("Failed to load rooms.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRooms(); }, [search, filterBuilding, filterStatus]);

  const filtered = useMemo(() => {
    return rooms.filter((r) => {
      const matchSearch = [r.name, r.building, r.id]
        .join(" ").toLowerCase()
        .includes(search.toLowerCase());
      // include room code in search
      const matchSearchWithCode = [r.name, r.building, r.id, r.code]
        .join(" ").toLowerCase()
        .includes(search.toLowerCase());
      const matchBuilding = filterBuilding === "All Buildings" || r.building === filterBuilding;
      const matchStatus   = filterStatus === "All Status"      || r.status === filterStatus;
      return matchSearchWithCode && matchBuilding && matchStatus;
    });
  }, [rooms, search, filterBuilding, filterStatus]);

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated  = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => { setCurrentPage(1); }, [search, filterBuilding, filterStatus]);

  // Summary stats
  const available   = rooms.filter((r) => r.status === "Available").length;
  const occupied    = rooms.filter((r) => r.status === "Occupied").length;
  const maintenance = rooms.filter((r) => r.status === "Maintenance").length;
  const totalCap    = rooms.reduce((s, r) => s + (r.capacity ?? 0), 0);

  const hasActiveFilter =
    filterBuilding !== "All Buildings" ||
    filterStatus !== "All Status";

  const clearFilters = () => {
    setFilterBuilding("All Buildings");
    setFilterStatus("All Status");
    setShowFilter(false);
  };

  // Handlers
  const handleAdd = () => {
    setSelected(null);
    setModalMode("add");
    setModalOpen(true);
  };

  const handleEdit = (room) => {
    setSelected(room);
    setModalMode("edit");
    setModalOpen(true);
  };

  const handleView = (room) => {
    setSelected(room);
    setViewOpen(true);
  };

  const handleDeleteClick = (room) => {
    setDeleteTarget(room);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setDeleteLoading(true);
    try {
      await roomService.delete(deleteTarget.id);
      setRooms((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setConfirmOpen(false);
    } catch {
      setError("Failed to delete room.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleModalSubmit = async (formData) => {
    if (modalMode === "add") {
      const res = await roomService.create({ ...formData });
      setRooms((prev) => [res.data, ...prev]);
    } else {
      const res = await roomService.update(selected.id, { ...formData });
      setRooms((prev) =>
        prev.map((r) => r.id === selected.id ? res.data : r)
      );
    }
    setModalOpen(false);
  };

  const handleExport = async () => {
    try {
      // TODO: const blob = await roomService.export(); download it
      alert("Export feature will be connected to backend.");
    } catch {
      alert("Export failed.");
    }
  };

  const STATUS_ICON = {
    Available:   { color: "text-green-500",  bg: "bg-green-50"  },
    Occupied:    { color: "text-red-500",    bg: "bg-red-50"    },
    Maintenance: { color: "text-yellow-500", bg: "bg-yellow-50" },
  };

  return (
    <>
      <TopBar
        title="Rooms"
        subtitle="Manage and monitor classroom occupancy"
        onAddNew={handleAdd}
        addNewLabel="Add Room"
        search={search}
        onSearch={setSearch}
      />

      <div className="space-y-5 p-4 sm:p-6">

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Rooms",       value: rooms.length, icon: DoorOpen,   color: "text-pup-maroon", bg: "bg-red-50"    },
            { label: "Available",         value: available,    icon: Building2,  color: "text-green-600",  bg: "bg-green-50"  },
            { label: "Occupied",          value: occupied,     icon: Users,      color: "text-red-500",    bg: "bg-red-50"    },
            { label: "Under Maintenance", value: maintenance,  icon: Wrench,     color: "text-yellow-600", bg: "bg-yellow-50" },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_10px_25px_rgba(15,23,42,0.05)] flex items-center gap-4"
            >
              <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <s.icon size={22} className={s.color} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                <p className="text-sm text-gray-400">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="rounded-2xl border border-gray-100 bg-white shadow-[0_10px_25px_rgba(15,23,42,0.05)]">

          {/* Table Header */}
          <div className="flex flex-col gap-3 border-b border-white/40 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-bold text-gray-800">Room Management</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {filtered.length} room{filtered.length !== 1 ? "s" : ""} found
                {` • Total capacity: ${totalCap.toLocaleString()}`}
              </p>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              {/* Export Button */}
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              >
                <Download size={14} />
                Export
              </button>

              {/* Import button removed */}

              {/* Filter Button */}
              <div className="relative">
                <button
                  onClick={() => setShowFilter((v) => !v)}
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm border rounded-lg transition-colors ${
                    hasActiveFilter
                      ? "border-pup-maroon text-pup-maroon bg-red-50"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Filter size={14} />
                  Filter
                  {hasActiveFilter && (
                    <span className="w-2 h-2 bg-pup-maroon rounded-full" />
                  )}
                </button>

                {/* Filter Dropdown */}
                {showFilter && (
                  <div className="absolute right-0 z-10 mt-2 w-64 rounded-xl border border-gray-100 bg-white p-4 shadow-lg space-y-4">

                    {/* Filter by Status */}
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                        Status
                      </p>
                      <div className="space-y-1">
                        {STATUS_LIST.map((s) => (
                          <button
                            key={s}
                            onClick={() => setFilterStatus(s)}
                            className={`w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${
                              filterStatus === s
                                ? "bg-pup-maroon text-white"
                                : "hover:bg-gray-50 text-gray-700"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filter by Type */}
                    <div>
                      {/* Room Type filter removed (backend no longer has `type`) */}
                    </div>

                    {/* Filter by Building */}
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase mb-2">
                        Building
                      </p>
                      <div className="space-y-1">
                        {BUILDINGS.map((b) => (
                          <button
                            key={b}
                            onClick={() => setFilterBuilding(b)}
                            className={`w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${
                              filterBuilding === b
                                ? "bg-pup-maroon text-white"
                                : "hover:bg-gray-50 text-gray-700"
                            }`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>

                    {hasActiveFilter && (
                      <button
                        onClick={clearFilters}
                        className="w-full px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors text-center"
                      >
                        Clear All Filters
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase tracking-wide">
                  <th className="text-left px-6 py-3 font-semibold">Code</th>
                  <th className="text-left px-6 py-3 font-semibold">Room Name</th>
                  <th className="text-left px-6 py-3 font-semibold">Floor</th>
                  <th className="text-left px-6 py-3 font-semibold">Capacity</th>
                  {/* Type column removed (backend no longer provides `type`) */}
                  <th className="text-left px-6 py-3 font-semibold">Status</th>
                  <th className="text-left px-6 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading && [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-gray-50 animate-pulse">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-100 rounded w-20" />
                      </td>
                    ))}
                  </tr>
                ))}

                {!loading && error && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-red-400">
                      {error}
                    </td>
                  </tr>
                )}

                {!loading && !error && paginated.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <DoorOpen size={36} className="text-gray-200 mx-auto mb-2" />
                      <p className="text-sm text-gray-400">No rooms found.</p>
                      {hasActiveFilter && (
                        <button
                          onClick={clearFilters}
                          className="mt-2 text-xs text-pup-maroon hover:underline"
                        >
                          Clear filters
                        </button>
                      )}
                    </td>
                  </tr>
                )}

                {!loading && !error && paginated.map((room) => (
                  <tr
                    key={room.id}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-xs text-gray-400 font-medium">{room.code || (room.id ? `R${room.id}` : "")}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-gray-800">{room.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 text-xs">{room.floor}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <Users size={13} className="text-gray-400" />
                        <span className="text-sm font-semibold text-gray-700">
                          {room.capacity}
                        </span>
                      </div>
                    </td>
                    {/* Type column removed (backend no longer provides `type`) */}
                    <td className="px-6 py-4">
                      <StatusBadge status={room.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleView(room)}
                          className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => handleEdit(room)}
                          className="p-1.5 text-gray-400 hover:text-pup-maroon hover:bg-red-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(room)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && !error && (
            <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs text-gray-400">
                Showing {filtered.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}–
                {Math.min(currentPage * pageSize, filtered.length)} of{" "}
                {filtered.length} rooms
              </p>
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-2">
                  <label htmlFor="room-page-size" className="whitespace-nowrap text-xs text-gray-500">
                    Rows per page
                  </label>
                  <select
                    id="room-page-size"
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
                {filtered.length > pageSize && (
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
          )}
        </div>
      </div>

      {/* Modals */}
      <RoomModal
        open={modalOpen}
        mode={modalMode}
        data={selected}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
      />

      {/* Temporary import UI removed */}

      <RoomViewModal
        open={viewOpen}
        data={selected}
        onClose={() => setViewOpen(false)}
        onEdit={(room) => {
          setViewOpen(false);
          setSelected(room);
          setModalMode("edit");
          setModalOpen(true);
        }}
      />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Room"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Active schedules assigned to this room will be affected.`}
        confirmLabel="Delete"
        confirmStyle="danger"
        loading={deleteLoading}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
};

export default RoomsPage;
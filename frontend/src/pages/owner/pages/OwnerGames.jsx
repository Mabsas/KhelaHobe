
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  Gamepad2,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Layers3,
} from "lucide-react";
import ownerService from "../../../services/ownerService";
import { Skeleton } from "../../../components/LoadingState";
import Pagination from "../../../components/Pagination";

const emptyForm = {
  name: "",
  description: "",
};

const OwnerGames = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteGame, setDeleteGame] = useState(null);
  const [notice, setNotice] = useState(null);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const response = await ownerService.getGames();
      setGames(response?.data || []);
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to load your game catalogue.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const openCreateModal = () => {
    setEditingGame(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (game) => {
    setEditingGame(game);
    setForm({
      name: game.name || "",
      description: game.description || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingGame(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) return;

    try {
      setSaving(true);
      setNotice(null);

      if (editingGame) {
        const response = await ownerService.updateGame(
          editingGame.id,
          {
            name: form.name.trim(),
            description: form.description.trim() || null,
          }
        );

        const updatedGame = response?.data || {
          ...editingGame,
          ...form,
        };

        setGames((previous) =>
          previous.map((game) =>
            game.id === editingGame.id ? updatedGame : game
          )
        );

        setNotice({
          type: "success",
          message: "Game updated successfully.",
        });
      } else {
        const response = await ownerService.createGame({
          name: form.name.trim(),
          description: form.description.trim() || null,
        });

        const createdGame = response?.data;

        if (createdGame) {
          setGames((previous) =>
            [...previous, createdGame].sort((a, b) =>
              a.name.localeCompare(b.name)
            )
          );
        } else {
          await fetchGames();
        }

        setNotice({
          type: "success",
          message: "Game added to your catalogue.",
        });
      }

      setModalOpen(false);
      setEditingGame(null);
      setForm(emptyForm);
    } catch (error) {
      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteGame) return;

    try {
      setDeletingId(deleteGame.id);
      setNotice(null);

      await ownerService.deleteGame(deleteGame.id);

      setGames((previous) =>
        previous.filter((game) => game.id !== deleteGame.id)
      );

      setDeleteGame(null);
      setNotice({
        type: "success",
        message: "Game deleted successfully.",
      });
    } catch (error) {
      setDeleteGame(null);
      setNotice({
        type: "error",
        message:
          error.response?.data?.message ||
          "Unable to delete this game. Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const filteredGames = games.filter((game) =>
    game.name.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredGames.length / pageSize));
  const paginatedGames = filteredGames.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, pageSize]);

  return (
    <div className="min-h-full min-w-0 bg-slate-50 px-4 py-5 sm:px-6 sm:py-8 lg:px-9">
      <div className="mx-auto max-w-7xl">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
              <Gamepad2 size={16} />
              <span>Owner Management</span>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
              Game Catalogue
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Manage the games available across your Gaming Hub resources.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200/60 transition hover:bg-indigo-700"
          >
            <Plus size={17} />
            Add Game
          </button>
        </div>

        {/* Summary */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Games
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {games.length}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Gamepad2 size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Catalogue Status
                </p>
                <p className="mt-2 text-lg font-bold text-emerald-600">
                  {loading ? "Loading..." : "Up to date"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Your games are ready to be assigned to resources.
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Layers3 size={22} />
              </div>
            </div>
          </div>
        </div>

        {/* Notice */}
        <AnimatePresence>
          {notice && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${
                notice.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {notice.type === "success" ? (
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
              )}

              <p className="flex-1 text-sm font-medium">
                {notice.message}
              </p>

              <button
                type="button"
                onClick={() => setNotice(null)}
                className="opacity-70 transition hover:opacity-100"
              >
                <X size={17} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game list */}
        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Your Games
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                All games registered under your account.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search games..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-indigo-600" size={28} />
            </div>
          ) : filteredGames.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Gamepad2 size={30} />
              </div>

              <h3 className="mt-4 text-base font-semibold text-slate-800">
                {search ? "No games found" : "Your catalogue is empty"}
              </h3>

              <p className="mt-1 max-w-sm text-sm text-slate-500">
                {search
                  ? "Try searching with another game name."
                  : "Add your first game to start building your Gaming Hub catalogue."}
              </p>

              {!search && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Plus size={16} />
                  Add Your First Game
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {paginatedGames.map((game, index) => (
                <div
                  key={game.id}
                  className="kh-data-enter flex flex-col gap-4 px-5 py-5 transition hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between" style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Gamepad2 size={22} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-900">
                        {game.name}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                        {game.description || "No description added."}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(game)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteGame(game)}
                      disabled={deletingId === game.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-rose-100 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                    >
                      {deletingId === game.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && filteredGames.length > 0 && (
            <div className="px-5">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredGames.length}
                pageSize={pageSize}
                onPageChange={setCurrentPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setCurrentPage(1);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit modal */}
      {createPortal(
        <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingGame ? "Edit Game" : "Add New Game"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Add game details to your catalogue.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Game Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={150}
                    value={form.name}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        name: event.target.value,
                      }))
                    }
                    placeholder="e.g. FIFA 26"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description
                    <span className="ml-1 font-normal text-slate-400">
                      (Optional)
                    </span>
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Add a short description about this game..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || !form.name.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    {editingGame ? "Save Changes" : "Create Game"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.body
      )}

      {/* Delete confirmation modal */}
      {createPortal(
        <AnimatePresence>
        {deleteGame && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              className="my-auto w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <Trash2 size={22} />
              </div>

              <h2 className="mt-5 text-lg font-bold text-slate-900">
                Delete this game?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-800">
                  {deleteGame.name}
                </span>
                ? If it is assigned to any resource, the backend will prevent
                deletion.
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteGame(null)}
                  disabled={deletingId !== null}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deletingId !== null}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                >
                  {deletingId !== null && (
                    <Loader2 size={15} className="animate-spin" />
                  )}
                  Delete Game
                </button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
};

export default OwnerGames;

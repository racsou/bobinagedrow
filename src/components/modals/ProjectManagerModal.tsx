import { useRef, useState } from 'react';
import {
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  parseProjectJson,
  serializeProjectJson,
  triggerFileDownload,
} from '../../storage/jsonPortability.js';
import { useDesignerStore } from '../../store/useDesignerStore.js';

export function ProjectManagerModal() {
  const activeModal = useDesignerStore((s) => s.activeModal);
  const currentProject = useDesignerStore((s) => s.project);
  const savedProjects = useDesignerStore((s) => s.savedProjects);

  const setActiveModal = useDesignerStore((s) => s.setActiveModal);
  const createNewProject = useDesignerStore((s) => s.createNewProject);
  const openSavedProject = useDesignerStore((s) => s.openSavedProject);
  const renameProject = useDesignerStore((s) => s.renameProject);
  const duplicateProject = useDesignerStore((s) => s.duplicateProject);
  const deleteSavedProject = useDesignerStore((s) => s.deleteSavedProject);
  const importProject = useDesignerStore((s) => s.importProject);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [newName, setNewName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  if (activeModal !== 'projects') return null;

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseProjectJson(text, { assignNewId: true });
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    await importProject(parsed.project);
    e.target.value = '';
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl rounded-lg border border-[#CBD5E1] bg-white shadow-xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 bg-[#081426] text-white rounded-t-lg">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4.5 w-4.5 text-[#0CA3FF]" />
            <h2 className="text-sm font-bold">Local Projects (IndexedDB &amp; JSON)</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void createNewProject(newName);
              setNewName('');
            }}
            className="flex items-center gap-2 flex-1 min-w-[240px]"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New stator project name..."
              className="flex-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#0CA3FF] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#0CA3FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] cursor-pointer"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              <span>Create</span>
            </button>
          </form>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#0CA3FF]" />
              <span>Import JSON</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const json = serializeProjectJson(currentProject);
                const slug =
                  currentProject.name.toLowerCase().replace(/[^a-z0-9-_]+/g, '-') ||
                  'stator';
                void triggerFileDownload(
                  `${slug}.stator.json`,
                  json,
                  'application/json',
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#0CA3FF]" />
              <span>Export Current JSON</span>
            </button>
          </div>
        </div>

        {importError && (
          <div className="mx-4 mt-3 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
            {importError}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {savedProjects.length === 0 && (
            <p className="text-center text-xs text-[#64748B] py-8">
              No saved projects found yet.
            </p>
          )}
          {savedProjects.map((proj) => {
            const isCurrent = proj.id === currentProject.id;
            return (
              <div
                key={proj.id}
                className={`rounded-lg border p-3 flex items-center justify-between gap-3 ${
                  isCurrent
                    ? 'border-[#0CA3FF] bg-[#F0F9FF]'
                    : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {renamingId === proj.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void renameProject(proj.id, renameText);
                        setRenamingId(null);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        autoFocus
                        className="rounded border border-[#0CA3FF] bg-white px-2 py-1 text-xs font-semibold text-[#0F172A] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="rounded bg-[#0CA3FF] px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setRenamingId(null)}
                        className="rounded border border-[#CBD5E1] px-2 py-1 text-[11px] text-[#475569] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#0F172A] truncate">
                        {proj.name}
                      </span>
                      {isCurrent && (
                        <span className="rounded bg-[#0CA3FF] px-1.5 py-0.5 text-[10px] font-bold text-white">
                          ACTIVE
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-[#64748B] font-mono-tech">
                    <span>{proj.stator.slotCount} slots</span>
                    <span>OD {proj.stator.dimensions.outerDiameterMm} mm</span>
                    <span>ID {proj.stator.dimensions.innerDiameterMm} mm</span>
                    <span>{proj.connections.length} wires</span>
                    <span>
                      Updated {new Date(proj.updatedAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {!isCurrent && (
                    <button
                      type="button"
                      onClick={() => void openSavedProject(proj.id)}
                      className="rounded-md bg-[#0CA3FF] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0284C7] cursor-pointer"
                    >
                      Open
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(proj.id);
                      setRenameText(proj.name);
                    }}
                    className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] cursor-pointer"
                    title="Rename"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void duplicateProject(proj.id)}
                    className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const json = serializeProjectJson(proj);
                      const slug =
                        proj.name.toLowerCase().replace(/[^a-z0-9-_]+/g, '-') ||
                        'stator';
                      triggerFileDownload(`${slug}.stator.json`, json, 'application/json');
                    }}
                    className="p-1.5 rounded hover:bg-[#E2E8F0] text-[#475569] cursor-pointer"
                    title="Export JSON"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteSavedProject(proj.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-[#DC2626] cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

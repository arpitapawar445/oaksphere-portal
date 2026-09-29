'use client';

import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { useToast } from '@/components/toast';
import { Select } from '@/components/ui';
import { adminPatch, rowsOf, useAdminData, useSession } from '@/lib/admin';
import { API_URL } from '@/lib/api';
import { AdminPageHeader, AdminTable, Pill, SearchField, StatusControl, type Column } from './table';

type Row = Record<string, unknown>;

export interface InboxConfig {
  title: string;
  description: string;
  path: string;
  statuses: readonly string[];
  columns: Column<Row>[];
  emptyTitle?: string;
  emptyBody?: string;
  /** Renders a working resume download for the given owner. */
  resumeOwner?: 'applications' | 'candidates';
  /** Fields shown inside the audit trail. */
  detailOf?: (row: Row) => string;
}

export function InboxPage({ config }: { config: InboxConfig }) {
  const { token } = useSession();
  const toast = useToast();
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (status) params.set('status', status);
  params.set('limit', '50');

  const { data, loading, reload } = useAdminData<unknown>(
    `${config.path}?${params.toString()}`,
    token,
  );
  const { rows, total } = rowsOf<Row>(data);

  const patch = async (id: string, body: { status?: string; note?: string }) => {
    if (!token) return;
    const result = await adminPatch(config.path + `/${id}`, body, token);
    if (result.ok) {
      toast.success('Updated', 'The record and its audit trail were saved.');
      await reload();
    } else {
      toast.error('Could not update', result.message);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title={config.title}
        description={config.description}
        actions={
          <button
            type="button"
            onClick={() => void reload()}
            className="btn-outline px-4 py-2.5 text-sm"
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : undefined} />
            Refresh
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchField
          value={term}
          onChange={setTerm}
          onSubmit={() => setQuery(term.trim())}
          placeholder="Search name, email, phone…"
        />
        <Select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="w-48 py-2 text-sm"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {config.statuses.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
        <Pill tone="neutral">{total} records</Pill>
      </div>

      <AdminTable
        columns={[
          ...config.columns,
          {
            key: 'notes',
            label: 'Trail',
            render: (row) => {
              const notes = (row.notes as { text: string; by: string; at: string }[]) ?? [];
              if (!notes.length) return <span className="text-xs text-muted-foreground">—</span>;
              const id = String(row._id);
              const open = expanded === id;
              return (
                <div className="max-w-xs">
                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : id)}
                    className="text-xs font-semibold text-cta"
                  >
                    {notes.length} note{notes.length === 1 ? '' : 's'}
                  </button>
                  {open ? (
                    <ul className="mt-2 space-y-1.5">
                      {notes.map((note, index) => (
                        <li key={`${note.at}-${index}`} className="text-xs text-muted-foreground">
                          <span className="font-semibold text-primary">{note.by}</span>: {note.text}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            },
          },
          ...(config.resumeOwner
            ? [
                {
                  key: 'resume',
                  label: 'Resume',
                  render: (row: Row) => {
                    const resume = row.resume as { url?: string } | null;
                    if (!resume?.url) return <span className="text-xs text-muted-foreground">None</span>;
                    return (
                      <a
                        href={`${API_URL}/admin/resumes/${config.resumeOwner}/${String(row._id)}?token=${token ?? ''}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cta"
                      >
                        <Download size={13} />
                        Download
                      </a>
                    );
                  },
                },
              ]
            : []),
        ]}
        rows={rows}
        loading={loading}
        keyOf={(row) => String(row._id)}
        emptyTitle={config.emptyTitle}
        emptyBody={config.emptyBody}
        actions={(row) => (
          <div className="flex flex-col items-end gap-2">
            {config.detailOf ? (
              <p className="max-w-[16rem] text-right text-xs text-muted-foreground">
                {config.detailOf(row)}
              </p>
            ) : null}
            <StatusControl
              value={String(row.status ?? '')}
              options={config.statuses}
              onApply={(body) => patch(String(row._id), body)}
            />
          </div>
        )}
      />
    </div>
  );
}

'use client';

import Link from 'next/link';
import { ResourceManager, type ResourceConfig } from '@/components/admin/resource';
import { Pill } from '@/components/admin/table';
import { useSession } from '@/lib/admin';
import { formatSalary } from '@/lib/format';
import { EMPLOYMENT_TYPES } from '@oak/validators';

const config: ResourceConfig = {
  title: 'Jobs',
  description:
    'Create, publish and close roles. Closing a role keeps every application for reporting.',
  listPath: '/admin/jobs?limit=50',
  createPath: '/jobs',
  updatePath: (id) => `/jobs/${id}`,
  removePath: (id) => `/jobs/${id}`,
  listShape: 'paginated',
  nameOf: (row) => String(row.title ?? 'role'),
  fields: [
    { name: 'title', label: 'Job title', required: true, placeholder: 'Senior React Developer' },
    { name: 'slug', label: 'Slug', hint: 'Optional — generated from the title' },
    { name: 'city', label: 'City', required: true, placeholder: 'Bengaluru' },
    { name: 'state', label: 'State', placeholder: 'Karnataka' },
    { name: 'industry', label: 'Industry', required: true, placeholder: 'IT' },
    {
      name: 'employmentType',
      label: 'Employment type',
      type: 'select',
      options: EMPLOYMENT_TYPES,
    },
    { name: 'companyType', label: 'Company type', placeholder: 'Product company · Series B' },
    { name: 'clientName', label: 'Client name', placeholder: 'Confidential — disclosed on shortlist' },
    { name: 'experienceMin', label: 'Experience min (yrs)', type: 'number', required: true },
    { name: 'experienceMax', label: 'Experience max (yrs)', type: 'number', required: true },
    { name: 'salaryMin', label: 'Salary min', type: 'number', required: true, hint: 'Annual, in INR' },
    { name: 'salaryMax', label: 'Salary max', type: 'number', required: true, hint: 'Annual, in INR' },
    {
      name: 'salaryPeriod',
      label: 'Salary period',
      type: 'select',
      options: ['year', 'month'],
    },
    { name: 'openings', label: 'Openings', type: 'number', required: true },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: ['published', 'draft', 'closed'],
      required: true,
    },
    { name: 'isUrgent', label: 'Mark as urgent hire', type: 'checkbox' },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: true,
      placeholder: 'What the role owns, the team, the product.',
    },
    {
      name: 'responsibilities',
      label: 'Responsibilities',
      type: 'csv',
      hint: 'Comma separated — each item becomes a bullet',
    },
    { name: 'skills', label: 'Skills', type: 'csv', hint: 'Comma separated' },
    { name: 'perks', label: 'Perks', type: 'csv', hint: 'Comma separated' },
  ],
  columns: [
    {
      key: 'title',
      label: 'Role',
      render: (row) => (
        <div>
          <p className="font-semibold text-primary">{String(row.title)}</p>
          <p className="text-xs text-muted-foreground">
            {String(row.city)} · {String(row.industry)} · {String(row.employmentType)}
          </p>
          <Link
            href={`/jobs/${String(row.slug)}`}
            target="_blank"
            className="text-xs font-semibold text-cta"
          >
            View public page
          </Link>
        </div>
      ),
    },
    {
      key: 'salary',
      label: 'Salary',
      render: (row) =>
        formatSalary(
          Number(row.salaryMin ?? 0),
          Number(row.salaryMax ?? 0),
          (row.salaryPeriod as 'month' | 'year') ?? 'year',
        ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const status = String(row.status);
        return (
          <Pill tone={status === 'published' ? 'success' : status === 'draft' ? 'cta' : 'danger'}>
            {status}
          </Pill>
        );
      },
    },
    {
      key: 'applicationCount',
      label: 'Applications',
      render: (row) => (
        <span>
          {Number(row.applicationCount ?? 0)} · {Number(row.viewCount ?? 0)} views
        </span>
      ),
    },
    {
      key: 'openings',
      label: 'Openings',
      render: (row) => <span>{Number(row.openings ?? 1)}</span>,
    },
  ],
};

export default function AdminJobsPage() {
  const { token } = useSession();
  if (!token) return null;
  return <ResourceManager config={config} token={token} />;
}

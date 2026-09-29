'use client';

import { notFound } from 'next/navigation';
import { ResourceManager, type ResourceConfig } from '@/components/admin/resource';
import { Pill } from '@/components/admin/table';
import { useSession } from '@/lib/admin';

const AUDIENCE_OPTIONS = ['employer', 'candidate', 'all'] as const;

const text = (value: unknown, length = 90) => {
  const string = String(value ?? '');
  return string.length > length ? `${string.slice(0, length)}…` : string;
};

const CONFIGS: Record<string, ResourceConfig> = {
  services: {
    title: 'Services',
    description: 'The nine engagement models shown on /services and the homepage grid.',
    listPath: '/admin/services',
    createPath: '/admin/services',
    updatePath: (id) => `/admin/services/${id}`,
    removePath: (id) => `/admin/services/${id}`,
    listShape: 'array',
    nameOf: (row) => String(row.title ?? 'service'),
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'slug', label: 'Slug', hint: 'Optional — generated from the title' },
      { name: 'shortDesc', label: 'Short description', type: 'textarea', required: true },
      { name: 'longDesc', label: 'Long description', type: 'textarea' },
      { name: 'icon', label: 'Icon', hint: 'users, layers, crown, receipt, globe, zap, door-open…' },
      { name: 'audience', label: 'Audience', type: 'select', options: AUDIENCE_OPTIONS },
      { name: 'deliverables', label: 'Deliverables', type: 'csv', hint: 'Comma separated' },
      { name: 'sla', label: 'SLA', placeholder: 'First shortlist in 48 hours' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'isActive', label: 'Visible on the website', type: 'checkbox' },
    ],
    columns: [
      {
        key: 'title',
        label: 'Service',
        render: (row) => (
          <div>
            <p className="font-semibold text-primary">{String(row.title)}</p>
            <p className="text-xs text-muted-foreground">{text(row.shortDesc, 80)}</p>
          </div>
        ),
      },
      { key: 'sla', label: 'SLA', render: (row) => text(row.sla, 40) },
      { key: 'order', label: 'Order' },
      {
        key: 'isActive',
        label: 'Visible',
        render: (row) => (
          <Pill tone={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'live' : 'hidden'}</Pill>
        ),
      },
    ],
  },
  industries: {
    title: 'Industries',
    description: 'Industry tiles, role families and skills shown across the site.',
    listPath: '/admin/industries',
    createPath: '/admin/industries',
    updatePath: (id) => `/admin/industries/${id}`,
    removePath: (id) => `/admin/industries/${id}`,
    listShape: 'array',
    nameOf: (row) => String(row.title ?? 'industry'),
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'slug', label: 'Slug', hint: 'Optional — generated from the title' },
      { name: 'desc', label: 'Description', type: 'textarea', required: true },
      { name: 'longDesc', label: 'Long description', type: 'textarea' },
      { name: 'icon', label: 'Icon' },
      { name: 'jobCountLabel', label: 'Placement count label', placeholder: '4,800+' },
      { name: 'rolesHired', label: 'Roles hired', type: 'csv' },
      { name: 'skills', label: 'Skills in demand', type: 'csv' },
      { name: 'jobCount', label: 'Numeric placement count', type: 'number' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'isActive', label: 'Visible on the website', type: 'checkbox' },
    ],
    columns: [
      {
        key: 'title',
        label: 'Industry',
        render: (row) => (
          <div>
            <p className="font-semibold text-primary">{String(row.title)}</p>
            <p className="text-xs text-muted-foreground">{text(row.desc, 80)}</p>
          </div>
        ),
      },
      { key: 'jobCountLabel', label: 'Placements' },
      { key: 'order', label: 'Order' },
      {
        key: 'isActive',
        label: 'Visible',
        render: (row) => (
          <Pill tone={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'live' : 'hidden'}</Pill>
        ),
      },
    ],
  },
  faqs: {
    title: 'FAQs',
    description: 'Answers surfaced on the homepage, employer and candidate pages.',
    listPath: '/admin/faqs',
    createPath: '/admin/faqs',
    updatePath: (id) => `/admin/faqs/${id}`,
    removePath: (id) => `/admin/faqs/${id}`,
    listShape: 'array',
    nameOf: (row) => String(row.question ?? 'FAQ'),
    fields: [
      { name: 'question', label: 'Question', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
      { name: 'audience', label: 'Audience', type: 'select', options: AUDIENCE_OPTIONS },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'isActive', label: 'Visible on the website', type: 'checkbox' },
    ],
    columns: [
      {
        key: 'question',
        label: 'Question',
        render: (row) => <p className="max-w-md font-semibold text-primary">{String(row.question)}</p>,
      },
      {
        key: 'audience',
        label: 'Audience',
        render: (row) => <Pill tone="neutral">{String(row.audience)}</Pill>,
      },
      {
        key: 'isActive',
        label: 'Visible',
        render: (row) => (
          <Pill tone={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'live' : 'hidden'}</Pill>
        ),
      },
    ],
  },
  testimonials: {
    title: 'Testimonials',
    description: 'Client quotes shown on the homepage.',
    listPath: '/admin/testimonials',
    createPath: '/admin/testimonials',
    updatePath: (id) => `/admin/testimonials/${id}`,
    removePath: (id) => `/admin/testimonials/${id}`,
    listShape: 'array',
    nameOf: (row) => String(row.company ?? 'testimonial'),
    fields: [
      { name: 'quote', label: 'Quote', type: 'textarea', required: true },
      { name: 'authorRole', label: 'Author role', required: true },
      { name: 'company', label: 'Company', required: true },
      { name: 'rating', label: 'Rating (1-5)', type: 'number' },
      { name: 'order', label: 'Display order', type: 'number' },
      { name: 'isActive', label: 'Visible on the website', type: 'checkbox' },
    ],
    columns: [
      {
        key: 'company',
        label: 'Client',
        render: (row) => (
          <div>
            <p className="font-semibold text-primary">{String(row.company)}</p>
            <p className="text-xs text-muted-foreground">{String(row.authorRole)}</p>
          </div>
        ),
      },
      { key: 'quote', label: 'Quote', render: (row) => text(row.quote, 110) },
      { key: 'rating', label: 'Rating' },
      {
        key: 'isActive',
        label: 'Visible',
        render: (row) => (
          <Pill tone={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'live' : 'hidden'}</Pill>
        ),
      },
    ],
  },
  insights: {
    title: 'Insights',
    description: 'Hiring playbooks shown on the homepage and at /insights/:slug.',
    listPath: '/admin/insights',
    createPath: '/admin/insights',
    updatePath: (id) => `/admin/insights/${id}`,
    removePath: (id) => `/admin/insights/${id}`,
    listShape: 'array',
    nameOf: (row) => String(row.title ?? 'insight'),
    fields: [
      { name: 'title', label: 'Title', required: true },
      { name: 'slug', label: 'Slug', hint: 'Optional — generated from the title' },
      { name: 'tag', label: 'Tag', placeholder: 'Hiring playbook' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', required: true },
      { name: 'body', label: 'Body', type: 'textarea', required: true, hint: 'Blank lines create paragraphs' },
      { name: 'readMinutes', label: 'Read time (minutes)', type: 'number' },
      { name: 'coverUrl', label: 'Cover image URL' },
      { name: 'isActive', label: 'Visible on the website', type: 'checkbox' },
    ],
    columns: [
      {
        key: 'title',
        label: 'Article',
        render: (row) => (
          <div>
            <p className="font-semibold text-primary">{String(row.title)}</p>
            <p className="text-xs text-muted-foreground">{text(row.excerpt, 80)}</p>
          </div>
        ),
      },
      { key: 'tag', label: 'Tag' },
      { key: 'readMinutes', label: 'Read time' },
      {
        key: 'isActive',
        label: 'Visible',
        render: (row) => (
          <Pill tone={row.isActive ? 'success' : 'danger'}>{row.isActive ? 'live' : 'hidden'}</Pill>
        ),
      },
    ],
  },
};

export default function AdminContentPage({ params }: { params: { resource: string } }) {
  const { token } = useSession();
  const config = CONFIGS[params.resource];

  if (!config) notFound();
  if (!token) return null;

  return <ResourceManager config={config} token={token} />;
}

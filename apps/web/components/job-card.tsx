import Link from 'next/link';
import { ArrowRight, BriefcaseBusiness, Clock, IndianRupee, MapPin, Users } from 'lucide-react';
import { formatExperience, formatSalary, postedLabel, titleCase } from '@/lib/format';
import type { Job } from '@/lib/types';
import { Badge, Card } from './ui';

export function JobCard({ job, compact = false }: { job: Job; compact?: boolean }) {
  return (
    <Card as="article" className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold leading-snug">
            <Link href={`/jobs/${job.slug}`} className="transition hover:text-cta">
              {job.title}
            </Link>
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {job.companyType || 'Client partner'} · {titleCase(job.industry)}
          </p>
        </div>
        {job.isUrgent ? <Badge tone="cta">Urgent</Badge> : null}
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <Meta icon={<MapPin size={15} />} label={job.city} />
        <Meta icon={<Clock size={15} />} label={formatExperience(job.experienceMin, job.experienceMax)} />
        <Meta
          icon={<IndianRupee size={15} />}
          label={formatSalary(job.salaryMin, job.salaryMax, job.salaryPeriod)}
        />
        <Meta icon={<BriefcaseBusiness size={15} />} label={titleCase(job.employmentType)} />
      </dl>

      {!compact && job.skills.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {job.skills.slice(0, 5).map((skill) => (
            <li key={skill}>
              <Badge tone="neutral">{skill}</Badge>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-xs text-muted-foreground">
          {postedLabel(job.postedAt)}
          {job.openings > 1 ? ` · ${job.openings} openings` : ''}
        </span>
        <Link
          href={`/jobs/${job.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-cta transition hover:gap-2.5"
        >
          View & apply
          <ArrowRight size={16} />
        </Link>
      </div>
    </Card>
  );
}

function Meta({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-muted-foreground">
      <span className="text-cta">{icon}</span>
      <span className="truncate">{label}</span>
    </div>
  );
}

export function JobCountChip({ count }: { count: number }) {
  return (
    <Badge tone="neutral">
      <Users size={13} />
      {count} live {count === 1 ? 'role' : 'roles'}
    </Badge>
  );
}

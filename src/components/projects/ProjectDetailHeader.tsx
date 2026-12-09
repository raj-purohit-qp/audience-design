'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  displayProjectName,
  topUpChipLabel,
  type SingleCountryProjectDetail,
} from '@/data/audience-project-store';
import { PageHeaderRule } from '@/components/ui/PageHeader';
import { detailPageGutter } from '@/components/ui/page-layout';
import { ProjectHeaderAnalyticsActions } from '@/components/projects/ProjectHeaderAnalyticsActions';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuChip = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuChip })),
  { ssr: false },
);
const WuHeading = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuHeading })),
  { ssr: false },
);
const WuSubtext = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSubtext })),
  { ssr: false },
);
const WuTooltip = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTooltip })),
  { ssr: false },
);

function statusChipColor(
  status: SingleCountryProjectDetail['status'],
): 'success' | 'warning' | 'danger' | undefined {
  if (status === 'Live') return 'success';
  if (status === 'Paused') return 'warning';
  if (status === 'Closed') return 'danger';
  return undefined;
}

interface ProjectDetailHeaderProps {
  project: SingleCountryProjectDetail;
  onEdit: () => void;
  onLaunch: () => void;
  onPause: () => void;
  onResume: () => void;
  onClose: () => void;
  onTopUp?: () => void;
  readOnly?: boolean;
}

export function ProjectDetailHeader({
  project,
  onEdit,
  onLaunch,
  onPause,
  onResume,
  onClose,
  onTopUp,
  readOnly = false,
}: ProjectDetailHeaderProps) {
  const isDraft = project.status === 'Draft';
  const isLive = project.status === 'Live';
  const topUpChip = topUpChipLabel(project.name, Boolean(project.topUpOfProjectId));

  const metaItems: { icon: string; text: string; href?: string }[] = isDraft
    ? [
        { icon: 'wm-tag', text: `# ${project.projectId}` },
        { icon: 'wm-person', text: project.client },
        { icon: 'wm-event', text: `Due ${project.dueDate}` },
      ]
    : [
        { icon: 'wm-tag', text: `# ${project.projectId}` },
        {
          icon: 'wm-open-in-new',
          text: `Survey: ${displayProjectName(project.name)}`,
          href: '#',
        },
        { icon: 'wm-rocket-launch', text: `Launched ${project.launchDate ?? '—'}` },
        { icon: 'wm-event', text: `Due ${project.dueDate}` },
      ];

  if (project.topUpOfProjectId && project.topUpOfProjectName) {
    metaItems.push({
      icon: 'wm-add',
      text: `Top-up of ${project.topUpOfProjectName}`,
      href: `/projects/${project.topUpOfProjectId}`,
    });
  }

  if (project.uniqueResponseProjects && project.uniqueResponseProjects.length > 0) {
    const names = project.uniqueResponseProjects.map((item) => item.name);
    metaItems.push({
      icon: 'wm-group',
      text:
        names.length === 1
          ? `Unique responses: ${names[0]}`
          : `Unique responses: ${names.length} projects`,
    });
  }

  return (
    <header className="sticky top-12 z-20 bg-white">
      <div className={`${detailPageGutter} flex flex-wrap items-start justify-between gap-4 py-5`}>
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {topUpChip ? (
              <WuChip size="sm" shape="rounded" variant="secondary">
                {topUpChip}
              </WuChip>
            ) : null}
            <WuHeading size="lg">{displayProjectName(project.name)}</WuHeading>
            <WuChip size="sm" shape="rounded" color={statusChipColor(project.status)}>
              {project.status}
            </WuChip>
            <WuChip size="sm" variant="secondary">
              {project.scopeTag}
            </WuChip>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {metaItems.map((item) =>
              item.href ? (
                item.href.startsWith('/projects/') ? (
                  <Link
                    key={item.text}
                    href={item.href}
                    className="inline-flex items-center gap-1 text-sm text-[#54606b] hover:text-[#1b87e6]"
                  >
                    <span className={`${item.icon} text-[15px]`} aria-hidden="true" />
                    <span className="max-w-[280px] truncate">{item.text}</span>
                  </Link>
                ) : (
                <a
                  key={item.text}
                  href={item.href}
                  className="inline-flex items-center gap-1 text-sm text-[#54606b] hover:text-[#1b87e6]"
                  onClick={(e) => e.preventDefault()}
                >
                  <span className={`${item.icon} text-[15px]`} aria-hidden="true" />
                  <span className="max-w-[280px] truncate">{item.text}</span>
                </a>
                )
              ) : (
                <WuSubtext key={item.text} size="sm" className="inline-flex items-center gap-1">
                  <span className={`${item.icon} text-[15px]`} aria-hidden="true" />
                  {item.text}
                </WuSubtext>
              ),
            )}
          </div>
        </div>

        {(!readOnly || !isDraft) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!readOnly && isDraft && (
            <>
              <WuButton
                variant="outlined"
                color="primary"
                Icon={<span className="wm-edit" />}
                iconPosition="left"
                onClick={onEdit}
              >
                Edit
              </WuButton>
              <WuButton
                Icon={<span className="wm-rocket-launch" />}
                iconPosition="left"
                onClick={onLaunch}
              >
                Launch survey
              </WuButton>
            </>
          )}

          {!readOnly && isLive && (
            <WuButton
              variant="outlined"
              color="primary"
              Icon={<span className="wm-pause" />}
              iconPosition="left"
              onClick={onPause}
            >
              Pause
            </WuButton>
          )}

          {!readOnly && project.status === 'Paused' && (
            <WuButton
              variant="outlined"
              color="primary"
              Icon={<span className="wm-play-arrow" />}
              iconPosition="left"
              onClick={onResume}
            >
              Resume
            </WuButton>
          )}

          {!readOnly && (isLive || project.status === 'Paused') && (
            <WuButton
              variant="outlined"
              color="error"
              Icon={<span className="wm-cancel" />}
              iconPosition="left"
              onClick={onClose}
            >
              Close
            </WuButton>
          )}

          {!readOnly && project.status === 'Closed' && onTopUp && (
            <WuTooltip content="Collect additional responses for this project." position="top" showArrow>
              <WuButton
                variant="outlined"
                color="primary"
                Icon={<span className="wm-add" />}
                iconPosition="left"
                onClick={onTopUp}
              >
                Top-up
              </WuButton>
            </WuTooltip>
          )}

          {!isDraft && <ProjectHeaderAnalyticsActions />}
        </div>
        )}
      </div>
      <PageHeaderRule />
    </header>
  );
}

export function ReconciliationTabTrigger({ disabled }: { disabled?: boolean }) {
  const content = (
    <>
      <span className="wm-assignment-return text-base" aria-hidden="true" />
      Reconciliation
    </>
  );

  if (disabled) {
    return (
      <span
        className="flex cursor-not-allowed items-center gap-1.5 opacity-45"
        title="Available when the project is closed"
        aria-disabled="true"
      >
        {content}
      </span>
    );
  }

  return <span className="flex items-center gap-1.5">{content}</span>;
}

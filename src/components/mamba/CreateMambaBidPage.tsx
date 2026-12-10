'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { PageHeader } from '@/components/ui/PageHeader';
import { detailPageGutter } from '@/components/ui/page-layout';
import {
  CREATE_MAMBA_STATUS_OPTIONS,
  createMambaTicket,
  currentMambaActor,
  defaultMambaCountries,
  generateMambaProjectPin,
  getMambaDemoRole,
  searchMambaAccounts,
  setMambaDemoRole,
  type CreateMambaStatus,
  type MambaClientAccount,
  type MambaDemoRole,
} from '@/data/mock-mamba';
import type { MambaLivePath } from '@/data/mock-mamba-router';
import { FieldLabel, MambaAccountResultRow, MambaDemoRoleSelect } from './MambaShared';
import { MambaCountrySelect } from './MambaCountrySelect';
import { MambaLiveMappingFields } from './MambaLiveMappingFields';
import { MambaLivePathFields } from './MambaLivePathFields';
import { MambaSurveyFields } from './MambaSurveyFields';

const WuButton = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuButton })),
  { ssr: false },
);
const WuInput = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuInput })),
  { ssr: false },
);
const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);
const WuTextarea = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuTextarea })),
  { ssr: false },
);

export function CreateMambaBidPage() {
  const router = useRouter();
  const { showToast } = useWuShowToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState<MambaDemoRole>('admin');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<MambaClientAccount[]>([]);
  const [searched, setSearched] = useState(false);
  const [account, setAccount] = useState<MambaClientAccount | null>(null);
  const [createStatus, setCreateStatus] = useState<CreateMambaStatus>('bid');
  const [projectName, setProjectName] = useState('');
  const [countries, setCountries] = useState<string[]>([]);
  const [responses, setResponses] = useState('500');
  const [surveyLength, setSurveyLength] = useState('10');
  const [fieldTime, setFieldTime] = useState('7');
  const [criteria, setCriteria] = useState('');
  const [surveyLink, setSurveyLink] = useState('');
  const [selectedSurveyId, setSelectedSurveyId] = useState('');
  const [buyingCpi, setBuyingCpi] = useState('');
  const [quoteComment, setQuoteComment] = useState('');
  const [sellingCpi, setSellingCpi] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [contractName, setContractName] = useState('');
  const [vendors, setVendors] = useState<string[]>([]);
  const [assumedIr, setAssumedIr] = useState('');
  const [assumedLoi, setAssumedLoi] = useState('');
  const [vendorProjectId, setVendorProjectId] = useState('');
  const [projectMapping, setProjectMapping] = useState('');
  const [respondentMapping, setRespondentMapping] = useState('');
  const [projectPin, setProjectPin] = useState('');
  const [livePath, setLivePath] = useState<MambaLivePath>('mapping');
  const [routerId, setRouterId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRole(getMambaDemoRole());
  }, []);

  function handleRoleChange(next: MambaDemoRole) {
    setMambaDemoRole(next);
    setRole(next);
    if (next === 'admin') setCreateStatus('bid');
  }

  function handleStatusChange(next: CreateMambaStatus) {
    setCreateStatus(next);
    if (next === 'live' && !projectPin) {
      setProjectPin(generateMambaProjectPin());
    }
  }

  function handleSearch() {
    setSearched(true);
    setResults(searchMambaAccounts(query));
    setAccount(null);
  }

  const status = role === 'admin' ? 'bid' : createStatus;
  const needsQuote = status === 'quote_submitted' || status === 'win' || status === 'live';
  const needsWin = status === 'win' || status === 'live';
  const needsLive = status === 'live';

  const parsedResponses = Number(responses);
  const parsedLength = Number(surveyLength);
  const parsedField = Number(fieldTime);
  const parsedBuying = Number(buyingCpi);
  const parsedSelling = Number(sellingCpi);
  const parsedIr = Number(assumedIr);
  const parsedLoi = Number(assumedLoi);

  const canSubmit =
    Boolean(account) &&
    projectName.trim().length > 0 &&
    countries.length > 0 &&
    criteria.trim().length > 0 &&
    Number.isInteger(parsedResponses) &&
    parsedResponses >= 1 &&
    Number.isInteger(parsedLength) &&
    parsedLength >= 1 &&
    Number.isInteger(parsedField) &&
    parsedField >= 1 &&
    (!needsQuote || (Number.isFinite(parsedBuying) && parsedBuying > 0 && quoteComment.trim().length > 0)) &&
    (!needsWin || (Number.isFinite(parsedSelling) && parsedSelling > 0 && deliverables.trim().length > 0)) &&
    (!needsLive ||
      (livePath === 'router'
        ? routerId.length > 0
        : vendors.length > 0 &&
          surveyLink.trim().length > 0 &&
          Number.isInteger(parsedIr) &&
          parsedIr >= 1 &&
          Number.isInteger(parsedLoi) &&
          parsedLoi >= 1 &&
          vendorProjectId.trim().length > 0 &&
          projectMapping.trim().length > 0 &&
          respondentMapping.trim().length > 0 &&
          projectPin.trim().length > 0));

  function handleCreate() {
    if (!account || !canSubmit) return;
    const actor = currentMambaActor(role);
    setSubmitting(true);
    const result = createMambaTicket(
      {
        account,
        status,
        projectName,
        countries,
        responsesRequired: parsedResponses,
        surveyLengthMinutes: parsedLength,
        fieldTimeDays: parsedField,
        sampleCriteriaComment: criteria,
        surveyLink,
        buyingCpi: needsQuote ? parsedBuying : undefined,
        quoteComment: needsQuote ? quoteComment : undefined,
        sellingCpi: needsWin ? parsedSelling : undefined,
        deliverables: needsWin ? deliverables : undefined,
        contract: contractName ? { name: contractName, sizeLabel: '' } : undefined,
        livePath: needsLive ? livePath : undefined,
        routerId: needsLive && livePath === 'router' ? routerId : undefined,
        vendors: needsLive && livePath !== 'router' ? vendors : undefined,
        assumedIr: needsLive && livePath !== 'router' ? parsedIr : undefined,
        assumedLoi: needsLive && livePath !== 'router' ? parsedLoi : undefined,
        vendorProjectId: needsLive && livePath !== 'router' ? vendorProjectId : undefined,
        projectMapping: needsLive && livePath !== 'router' ? projectMapping : undefined,
        respondentMapping: needsLive && livePath !== 'router' ? respondentMapping : undefined,
        projectPin: needsLive && livePath !== 'router' ? projectPin : undefined,
      },
      actor,
    );
    setSubmitting(false);
    if (!result.ok) {
      showToast({ message: result.message, variant: 'error' });
      return;
    }
    showToast({ message: result.toast, variant: 'success' });
    router.replace('/mamba');
  }

  return (
    <div className="pb-8">
      <div className={`${detailPageGutter} pt-6`}>
        <PageHeader
          title="Create Mamba"
          description={
            role === 'pm'
              ? 'Search a client account, then enter the brief. Choose a status and fill every required field for that status.'
              : 'Search a client account, then enter the bid brief for the Audience PM team.'
          }
          divider
          action={<MambaDemoRoleSelect role={role} onChange={handleRoleChange} />}
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6 rounded-lg border border-[#e0e4e8] bg-white p-5 shadow-sm">
            <section>
              <p className="mb-3 text-base font-semibold text-[#1a2340]">Client account</p>
              <div className="flex items-end gap-3">
                <div className="w-80 max-w-full shrink-0">
                  <WuInput
                    Label="Search by email, user ID, or org ID"
                    labelPosition="top"
                    variant="outlined"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="sarah.chen@northstar.com"
                    Icon={<span className="wm-search" aria-hidden="true" />}
                    iconPosition="left"
                    className="w-full"
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleSearch();
                      }
                    }}
                  />
                </div>
                <WuButton onClick={handleSearch}>Search</WuButton>
              </div>
              {results.length > 0 && (
                <div className="mt-3 divide-y divide-[#eef0f3] rounded-md border border-[#e0e4e8]">
                  {results.map((item) => (
                    <MambaAccountResultRow
                      key={`${item.orgId}-${item.userId}`}
                      account={item}
                      selected={account?.orgId === item.orgId && account.userId === item.userId}
                      onSelect={() => {
                        setAccount(item);
                        setCountries((current) =>
                          current.length ? current : defaultMambaCountries(item),
                        );
                      }}
                      details={[
                        `Org ID: ${item.orgId} · Primary contact: ${item.email}`,
                        item.userId,
                      ]}
                    />
                  ))}
                </div>
              )}
              {searched && query.trim() && results.length === 0 ? (
                <p className="mt-2 text-sm text-[#8c9baa]">No accounts match that email, user ID, or org ID.</p>
              ) : null}
            </section>

            {account ? (
              <section className="space-y-4 border-t border-[#eef0f3] pt-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <p className="text-base font-semibold text-[#1a2340]">Project requirements</p>
                  {role === 'pm' ? (
                    <WuSelect
                      data={CREATE_MAMBA_STATUS_OPTIONS as unknown as Record<string, unknown>[]}
                      accessorKey={{ value: 'value', label: 'label' }}
                      value={
                        CREATE_MAMBA_STATUS_OPTIONS.find((item) => item.value === createStatus) as unknown as Record<
                          string,
                          unknown
                        >
                      }
                      onSelect={(item) => {
                        queueMicrotask(() => handleStatusChange((item as { value: CreateMambaStatus }).value));
                      }}
                      Label="Status"
                      labelPosition="left"
                      variant="outlined"
                      className="w-[14rem]"
                    />
                  ) : null}
                </div>
                <WuInput
                  Label="Project name"
                  labelPosition="top"
                  variant="outlined"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                  className="w-full"
                />
                <MambaCountrySelect value={countries} onChange={setCountries} />
                <div className="grid gap-4 sm:grid-cols-3">
                  <WuInput
                    Label="Responses required"
                    labelPosition="top"
                    variant="outlined"
                    value={responses}
                    onChange={(event) => setResponses(event.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full"
                  />
                  <WuInput
                    Label="Survey length (mins)"
                    labelPosition="top"
                    variant="outlined"
                    value={surveyLength}
                    onChange={(event) => setSurveyLength(event.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full"
                  />
                  <WuInput
                    Label="Field time (days)"
                    labelPosition="top"
                    variant="outlined"
                    value={fieldTime}
                    onChange={(event) => setFieldTime(event.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full"
                  />
                </div>
                <div>
                  <FieldLabel>Comment on sample criteria</FieldLabel>
                  <WuTextarea
                    value={criteria}
                    onChange={(event) => setCriteria(event.target.value)}
                    placeholder="Who should take this survey?"
                    className="w-full"
                  />
                </div>
                {!needsLive ? (
                  <MambaSurveyFields
                    surveyLink={surveyLink}
                    onSurveyLinkChange={setSurveyLink}
                    selectedSurveyId={selectedSurveyId}
                    onSurveyIdChange={setSelectedSurveyId}
                    optional
                  />
                ) : null}

                {needsQuote ? (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <WuInput
                      Label="Buying CPI"
                      labelPosition="top"
                      variant="outlined"
                      value={buyingCpi}
                      onChange={(event) => setBuyingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                      className="w-full"
                      Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                      iconPosition="left"
                    />
                    <div className="sm:col-span-2 xl:col-span-3">
                      <FieldLabel>Quote comment</FieldLabel>
                      <WuTextarea
                        value={quoteComment}
                        onChange={(event) => setQuoteComment(event.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>
                ) : null}

                {needsWin ? (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <WuInput
                      Label="Selling CPI"
                      labelPosition="top"
                      variant="outlined"
                      value={sellingCpi}
                      onChange={(event) => setSellingCpi(event.target.value.replace(/[^0-9.]/g, ''))}
                      className="w-full"
                      Icon={<span className="text-xs text-[#8c9baa]">$</span>}
                      iconPosition="left"
                    />
                    <div className="sm:col-span-2">
                      <FieldLabel>Deliverables</FieldLabel>
                      <WuTextarea
                        value={deliverables}
                        onChange={(event) => setDeliverables(event.target.value)}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <FieldLabel>Contract (optional)</FieldLabel>
                      <input
                        ref={fileRef}
                        type="file"
                        className="hidden"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) setContractName(file.name);
                        }}
                      />
                      <WuButton variant="outlined" className="w-full" onClick={() => fileRef.current?.click()}>
                        {contractName || 'Upload contract'}
                      </WuButton>
                    </div>
                  </div>
                ) : null}

                {needsLive ? (
                  <div className="space-y-4">
                    <MambaLivePathFields
                      livePath={livePath}
                      onLivePathChange={setLivePath}
                      routerId={routerId}
                      onRouterIdChange={setRouterId}
                    >
                      <MambaSurveyFields
                        surveyLink={surveyLink}
                        onSurveyLinkChange={setSurveyLink}
                        selectedSurveyId={selectedSurveyId}
                        onSurveyIdChange={setSelectedSurveyId}
                        buttonPosition="right"
                      />
                      <MambaLiveMappingFields
                        assumedIr={assumedIr}
                        assumedLoi={assumedLoi}
                        vendors={vendors}
                        vendorProjectId={vendorProjectId}
                        projectMapping={projectMapping}
                        respondentMapping={respondentMapping}
                        projectPin={projectPin}
                        surveyLink={surveyLink}
                        onAssumedIrChange={setAssumedIr}
                        onAssumedLoiChange={setAssumedLoi}
                        onVendorsChange={setVendors}
                        onVendorProjectIdChange={setVendorProjectId}
                        onProjectMappingChange={setProjectMapping}
                        onRespondentMappingChange={setRespondentMapping}
                        allowRemoveVendor={role === 'pm'}
                      />
                    </MambaLivePathFields>
                  </div>
                ) : null}

                <div className="flex justify-end gap-2">
                  <WuButton variant="secondary" onClick={() => router.push('/mamba')}>
                    Cancel
                  </WuButton>
                  <WuButton color="primary" onClick={handleCreate} disabled={!canSubmit} loading={submitting}>
                    Create ticket
                  </WuButton>
                </div>
              </section>
            ) : null}
          </div>

          <aside className="h-fit rounded-lg border border-[#e0e4e8] bg-[#f7f9fb] p-5">
            <p className="text-sm font-semibold text-[#1a2340]">Selected account</p>
            {account ? (
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-[#8c9baa]">Account name</dt>
                  <dd className="text-[#1a2340]">{account.accountName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#8c9baa]">Org ID</dt>
                  <dd className="text-[#1a2340]">{account.orgId}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#8c9baa]">Primary contact</dt>
                  <dd className="text-[#1a2340]">{account.email}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-[#8c9baa]">
                Search and select an account before filling the Create Mamba form.
              </p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

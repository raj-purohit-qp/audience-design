'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  getMambaDemoRole,
  mambaProjectPinForTicket,
  normalizeMambaVendors,
  type MambaStatus,
  type MambaTicket,
} from '@/data/mock-mamba';
import { defaultMambaCloseValues } from '@/data/mock-mamba';
import { MambaCloseFields } from './MambaCloseFields';
import { MambaLiveMappingFields } from './MambaLiveMappingFields';
import { MambaLivePathFields } from './MambaLivePathFields';
import type { MambaLivePath } from '@/data/mock-mamba-router';

export type MambaStatusChangePayload =
  | { status: 'quote_submitted'; buyingCpi: number; quoteComment: string }
  | { status: 'win'; sellingCpi: number; deliverables: string; contractName?: string }
  | {
      status: 'live';
      livePath: MambaLivePath;
      routerId?: string;
      vendors: string[];
      surveyLink: string;
      assumedIr: number;
      assumedLoi: number;
      vendorProjectId: string;
      projectMapping: string;
      respondentMapping: string;
      projectPin: string;
    }
  | {
      status: 'closed';
      responsesCollected: number;
      totalCost: number;
      creditsDeducted: number;
      comment?: string;
    }
  | { status: 'cancelled'; comment?: string };

interface MambaStatusChangeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket?: MambaTicket | null;
  targetStatus?: Exclude<MambaStatus, 'bid'> | null;
  submitting?: boolean;
  onSubmit: (payload: MambaStatusChangePayload) => void;
}

const COPY: Record<
  Exclude<MambaStatus, 'bid'>,
  { title: string; description: string; confirm: string }
> = {
  quote_submitted: {
    title: 'Quote submitted',
    description: 'Share the buying CPI and comments',
    confirm: 'Submit quote',
  },
  win: {
    title: 'Win',
    description: 'Share the selling CPI, client deliverables, and an optional contract',
    confirm: 'Mark as win',
  },
  live: {
    title: 'Live',
    description: 'Link a router, or add vendor details and survey mapping, before moving to live',
    confirm: 'Move to live',
  },
  closed: {
    title: 'Close ticket',
    description:
      'Confirm responses collected, total cost, and credits to deduct from the client account',
    confirm: 'Submit closure',
  },
  cancelled: {
    title: 'Cancel ticket',
    description: 'Cancel this ticket. You can add a comment for the activity log.',
    confirm: 'Cancel ticket',
  },
};

const MambaStatusChangeModalInner = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const {
        WuModal,
        WuModalHeader,
        WuModalContent,
        WuModalFooter,
        WuModalClose,
        WuButton,
        WuInput,
        WuTextarea,
      } = lib;

      return function MambaStatusChangeModalInner({
        open,
        onOpenChange,
        ticket,
        targetStatus,
        submitting = false,
        onSubmit,
      }: MambaStatusChangeModalProps) {
        const fileRef = useRef<HTMLInputElement>(null);
        const [buyingCpi, setBuyingCpi] = useState('');
        const [quoteComment, setQuoteComment] = useState('');
        const [sellingCpi, setSellingCpi] = useState('');
        const [deliverables, setDeliverables] = useState('');
        const [contractName, setContractName] = useState('');
        const [vendors, setVendors] = useState<string[]>([]);
        const [surveyLink, setSurveyLink] = useState('');
        const [assumedIr, setAssumedIr] = useState('');
        const [assumedLoi, setAssumedLoi] = useState('');
        const [vendorProjectId, setVendorProjectId] = useState('');
        const [projectMapping, setProjectMapping] = useState('');
        const [respondentMapping, setRespondentMapping] = useState('');
        const [projectPin, setProjectPin] = useState('');
        const [livePath, setLivePath] = useState<MambaLivePath>('mapping');
        const [routerId, setRouterId] = useState('');
        const [comment, setComment] = useState('');
        const [closeResponses, setCloseResponses] = useState('');
        const [closeTotalCost, setCloseTotalCost] = useState('');
        const [closeCredits, setCloseCredits] = useState('');

        useEffect(() => {
          if (!open || !ticket) return;
          setBuyingCpi(ticket.buyingCpi != null ? String(ticket.buyingCpi) : '');
          setQuoteComment(ticket.quoteComment ?? '');
          setSellingCpi(ticket.sellingCpi != null ? String(ticket.sellingCpi) : '');
          setDeliverables(ticket.deliverables ?? '');
          setContractName(ticket.contract?.name ?? '');
          setVendors(normalizeMambaVendors(ticket.vendors));
          setSurveyLink(ticket.surveyLink ?? '');
          setAssumedIr(ticket.assumedIr != null ? String(ticket.assumedIr) : '');
          setAssumedLoi(ticket.assumedLoi != null ? String(ticket.assumedLoi) : '');
          setVendorProjectId(ticket.vendorProjectId ?? '');
          setProjectMapping(ticket.projectMapping ?? '');
          setRespondentMapping(ticket.respondentMapping ?? '');
          setProjectPin(ticket.projectPin ?? mambaProjectPinForTicket(ticket.id));
          setLivePath(ticket.livePath === 'router' ? 'router' : 'mapping');
          setRouterId(ticket.routerId ?? '');
          setComment('');
          const closeDefaults = defaultMambaCloseValues(ticket);
          setCloseResponses(String(closeDefaults.responsesCollected));
          setCloseTotalCost(closeDefaults.totalCost.toFixed(2));
          setCloseCredits(closeDefaults.creditsDeducted.toFixed(2));
        }, [open, ticket]);

        if (!targetStatus) return null;

        const copy = COPY[targetStatus];
        const parsedBuying = Number(buyingCpi);
        const parsedSelling = Number(sellingCpi);
        const parsedIr = Number(assumedIr);
        const parsedLoi = Number(assumedLoi);
        const parsedCloseResponses = Number(closeResponses);
        const parsedCloseCost = Number(closeTotalCost);
        const parsedCloseCredits = Number(closeCredits);

        const canSubmit =
          targetStatus === 'quote_submitted'
            ? Number.isFinite(parsedBuying) && parsedBuying > 0 && quoteComment.trim().length > 0
            : targetStatus === 'win'
              ? Number.isFinite(parsedSelling) && parsedSelling > 0 && deliverables.trim().length > 0
              : targetStatus === 'live'
                ? livePath === 'router'
                  ? routerId.length > 0
                  : Boolean(
                      vendors.length > 0 &&
                        surveyLink.trim() &&
                        vendorProjectId.trim() &&
                        projectMapping.trim() &&
                        respondentMapping.trim() &&
                        projectPin.trim().length === 4 &&
                        Number.isFinite(parsedIr) &&
                        parsedIr > 0 &&
                        Number.isFinite(parsedLoi) &&
                        parsedLoi > 0,
                    )
                : targetStatus === 'closed'
                  ? Number.isInteger(parsedCloseResponses) &&
                    parsedCloseResponses >= 0 &&
                    Number.isFinite(parsedCloseCost) &&
                    parsedCloseCost >= 0 &&
                    Number.isFinite(parsedCloseCredits) &&
                    parsedCloseCredits >= 0
                  : true;

        function handleSubmit() {
          if (!targetStatus || !canSubmit) return;
          if (targetStatus === 'quote_submitted') {
            onSubmit({
              status: 'quote_submitted',
              buyingCpi: parsedBuying,
              quoteComment: quoteComment.trim(),
            });
          } else if (targetStatus === 'win') {
            onSubmit({
              status: 'win',
              sellingCpi: parsedSelling,
              deliverables: deliverables.trim(),
              contractName: contractName.trim() || undefined,
            });
          } else if (targetStatus === 'live') {
            onSubmit({
              status: 'live',
              livePath,
              routerId: livePath === 'router' ? routerId : undefined,
              vendors,
              surveyLink: surveyLink.trim(),
              assumedIr: parsedIr,
              assumedLoi: parsedLoi,
              vendorProjectId: vendorProjectId.trim(),
              projectMapping: projectMapping.trim(),
              respondentMapping: respondentMapping.trim(),
              projectPin: projectPin.trim(),
            });
          } else if (targetStatus === 'closed') {
            onSubmit({
              status: 'closed',
              responsesCollected: parsedCloseResponses,
              totalCost: parsedCloseCost,
              creditsDeducted: parsedCloseCredits,
              comment: comment.trim() || undefined,
            });
          } else {
            onSubmit({ status: targetStatus, comment: comment.trim() || undefined });
          }
          onOpenChange(false);
        }

        return (
          <WuModal
            open={open}
            onOpenChange={onOpenChange}
            variant={targetStatus === 'cancelled' ? 'critical' : 'action'}
            size={targetStatus === 'live' || targetStatus === 'closed' ? 'md' : 'sm'}
          >
            <WuModalHeader>{copy.title}</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                {copy.description}
                {ticket?.projectName ? ` for ${ticket.projectName}` : ''}.
              </p>
              {targetStatus === 'quote_submitted' ? (
                <div className="space-y-3">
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
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#54606b]">Comments</span>
                    <WuTextarea
                      value={quoteComment}
                      onChange={(event) => setQuoteComment(event.target.value)}
                      className="w-full"
                      placeholder="Notes for the ticket creator"
                    />
                  </div>
                </div>
              ) : null}
              {targetStatus === 'win' ? (
                <div className="space-y-3">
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
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#54606b]">
                      Client deliverables
                    </span>
                    <WuTextarea
                      value={deliverables}
                      onChange={(event) => setDeliverables(event.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#54606b]">
                      Contract (optional)
                    </span>
                    <input
                      ref={fileRef}
                      type="file"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setContractName(file.name);
                      }}
                    />
                    <WuButton
                      variant="outlined"
                      className="w-full"
                      onClick={() => fileRef.current?.click()}
                    >
                      {contractName || 'Upload contract'}
                    </WuButton>
                  </div>
                </div>
              ) : null}
              {targetStatus === 'live' ? (
                <div className="space-y-3">
                  <MambaLivePathFields
                    livePath={livePath}
                    onLivePathChange={setLivePath}
                    routerId={routerId}
                    onRouterIdChange={setRouterId}
                    currentTicketId={ticket?.id}
                  >
                    <WuInput
                      Label="Survey link"
                      labelPosition="top"
                      variant="outlined"
                      value={surveyLink}
                      onChange={(event) => setSurveyLink(event.target.value)}
                      className="w-full"
                      placeholder="https://"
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
                      allowRemoveVendor={getMambaDemoRole() === 'pm'}
                    />
                  </MambaLivePathFields>
                </div>
              ) : null}
              {targetStatus === 'closed' ? (
                <div className="space-y-4">
                  <MambaCloseFields
                    buyingCpi={ticket?.buyingCpi}
                    sellingCpi={ticket?.sellingCpi}
                    accountName={ticket?.account.accountName}
                    responses={closeResponses}
                    totalCost={closeTotalCost}
                    credits={closeCredits}
                    onResponsesChange={setCloseResponses}
                    onTotalCostChange={setCloseTotalCost}
                    onCreditsChange={setCloseCredits}
                  />
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#54606b]">
                      Comments (optional)
                    </span>
                    <WuTextarea
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      className="w-full"
                      placeholder="Added to the activity log"
                    />
                  </div>
                </div>
              ) : null}
              {targetStatus === 'cancelled' ? (
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[#54606b]">
                    Comments (optional)
                  </span>
                  <WuTextarea
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    className="w-full"
                    placeholder="Added to the activity log"
                  />
                </div>
              ) : null}
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton
                color={targetStatus === 'cancelled' ? 'error' : 'primary'}
                disabled={!canSubmit}
                loading={submitting}
                onClick={handleSubmit}
              >
                {copy.confirm}
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

export function MambaStatusChangeModal(props: MambaStatusChangeModalProps) {
  return <MambaStatusChangeModalInner {...props} />;
}

'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import { MAMBA_REDIRECT_LINK_LABELS, type MambaRedirectLinks } from '@/data/mock-mamba';
import {
  addMambaPanel,
  createMambaRouter,
  emptyRouterRedirects,
  mambaPanelSelectOptions,
  updateMambaPanel,
  type MambaPanel,
  type MambaRouterProject,
} from '@/data/mock-mamba-router';
import { MambaRedirectLinksList } from './MambaShared';

interface PanelModalProps {
  open: boolean;
  panel?: MambaPanel | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

interface CreateRouterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (router: MambaRouterProject) => void;
}

interface ViewRouterLinksModalProps {
  open: boolean;
  router?: MambaRouterProject | null;
  onOpenChange: (open: boolean) => void;
}

const PanelModalInner = dynamic(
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

      return function PanelModalInner({ open, panel, onOpenChange, onSaved }: PanelModalProps) {
        const { showToast } = useWuShowToast();
        const [name, setName] = useState('');
        const [notes, setNotes] = useState('');
        const [redirects, setRedirects] = useState<MambaRedirectLinks>(emptyRouterRedirects());

        useEffect(() => {
          if (!open) return;
          setName(panel?.name ?? '');
          setNotes(panel?.notes ?? '');
          setRedirects(panel?.redirects ?? emptyRouterRedirects());
        }, [open, panel]);

        const canSave =
          name.trim().length > 0 &&
          MAMBA_REDIRECT_LINK_LABELS.every((item) => redirects[item.key].trim().length > 0);

        function handleSave() {
          const result = panel
            ? updateMambaPanel(panel.id, { name, notes, redirects, status: panel.status })
            : addMambaPanel({ name, notes, redirects });
          if (!result.ok) {
            showToast({ message: result.message, variant: 'error' });
            return;
          }
          onSaved();
          onOpenChange(false);
          showToast({ message: result.toast, variant: 'success' });
        }

        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="lg">
            <WuModalHeader>{panel ? 'Edit panel' : 'Add panel'}</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                Panel redirects stay internal. Clients only receive masked QuestionPro redirects from a
                router.
              </p>
              <div className="space-y-3">
                <WuInput
                  Label="Panel name"
                  labelPosition="top"
                  variant="outlined"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full"
                  placeholder="Panel name"
                />
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[#54606b]">Notes (optional)</span>
                  <WuTextarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    className="w-full"
                    placeholder="Ops context for this panel"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MAMBA_REDIRECT_LINK_LABELS.map((item) => (
                    <WuInput
                      key={item.key}
                      Label={`${item.label} redirect`}
                      labelPosition="top"
                      variant="outlined"
                      value={redirects[item.key]}
                      onChange={(event) =>
                        setRedirects((current) => ({ ...current, [item.key]: event.target.value }))
                      }
                      className="w-full"
                      placeholder="https://"
                    />
                  ))}
                </div>
              </div>
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color="primary" onClick={handleSave} disabled={!canSave}>
                {panel ? 'Save panel' : 'Add panel'}
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

const CreateRouterModalInner = dynamic(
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
        WuSelect,
        WuTextarea,
      } = lib;

      return function CreateRouterModalInner({ open, onOpenChange, onSaved }: CreateRouterModalProps) {
        const { showToast } = useWuShowToast();
        const [name, setName] = useState('');
        const [panelId, setPanelId] = useState('');
        const [notes, setNotes] = useState('');
        const panelOptions = mambaPanelSelectOptions();

        useEffect(() => {
          if (!open) return;
          const options = mambaPanelSelectOptions();
          setName('');
          setPanelId(options[0]?.value ?? '');
          setNotes('');
        }, [open]);

        const canSave = name.trim().length > 0 && panelId.length > 0;

        function handleSave() {
          const result = createMambaRouter({ name, panelId, notes });
          if (!result.ok) {
            showToast({ message: result.message, variant: 'error' });
            return;
          }
          onSaved(result.item);
          onOpenChange(false);
          showToast({ message: result.toast, variant: 'success' });
        }

        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="md">
            <WuModalHeader>Create router</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                Select a panel. This router gets its own masked QuestionPro redirects to share with the
                client.
              </p>
              {panelOptions.length === 0 ? (
                <p className="text-sm text-[#54606b]">Add an active panel before creating a router.</p>
              ) : (
                <div className="space-y-3">
                  <WuInput
                    Label="Router name"
                    labelPosition="top"
                    variant="outlined"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="w-full"
                    placeholder="Project or study name"
                  />
                  <WuSelect
                    data={panelOptions as unknown as Record<string, unknown>[]}
                    accessorKey={{ value: 'value', label: 'label' }}
                    value={
                      (panelOptions.find((item) => item.value === panelId) ??
                        panelOptions[0]) as unknown as Record<string, unknown>
                    }
                    onSelect={(item) => {
                      queueMicrotask(() => setPanelId((item as { value: string }).value));
                    }}
                    Label="Panel"
                    labelPosition="top"
                    variant="outlined"
                    className="w-full"
                  />
                  <div>
                    <span className="mb-1.5 block text-xs font-medium text-[#54606b]">
                      Notes (optional)
                    </span>
                    <WuTextarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      className="w-full"
                      placeholder="Third-party survey platform or ops context"
                    />
                  </div>
                </div>
              )}
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color="primary" onClick={handleSave} disabled={!canSave}>
                Create router
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

const ViewRouterLinksModalInner = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const { WuModal, WuModalHeader, WuModalContent, WuModalFooter, WuModalClose } = lib;

      return function ViewRouterLinksModalInner({
        open,
        router,
        onOpenChange,
      }: ViewRouterLinksModalProps) {
        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="lg">
            <WuModalHeader>{router ? `${router.name} · ${router.code}` : 'Masked redirects'}</WuModalHeader>
            <WuModalContent>
              {router ? (
                <MambaRedirectLinksList
                  title="Masked QuestionPro redirects"
                  note="Share these with the client. Do not share panel redirects."
                  links={router.maskedRedirects}
                />
              ) : null}
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Close</WuModalClose>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

export function MambaPanelModal(props: PanelModalProps) {
  return <PanelModalInner {...props} />;
}

export function MambaCreateRouterModal(props: CreateRouterModalProps) {
  return <CreateRouterModalInner {...props} />;
}

export function MambaViewRouterLinksModal(props: ViewRouterLinksModalProps) {
  return <ViewRouterLinksModalInner {...props} />;
}

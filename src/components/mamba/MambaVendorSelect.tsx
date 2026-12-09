'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useWuShowToast } from '@npm-questionpro/wick-ui-lib';
import {
  addMambaVendor,
  MAMBA_ADD_VENDOR_VALUE,
  MAMBA_REDIRECT_LINK_LABELS,
  mambaVendorSelectOptions,
  normalizeMambaVendors,
  type MambaRedirectLinks,
} from '@/data/mock-mamba';

const WuSelect = dynamic(
  () => import('@npm-questionpro/wick-ui-lib').then((m) => ({ default: m.WuSelect })),
  { ssr: false },
);

const EMPTY_LINKS: MambaRedirectLinks = {
  complete: '',
  terminate: '',
  overQuota: '',
  qualityTerminate: '',
};

const VENDOR_REDIRECT_EXAMPLE_FULL =
  'https://spectrumsurveys.com/surveydone?st=21&transaction_id=${custom1}';
const VENDOR_REDIRECT_EXAMPLE_ENTER = 'https://spectrumsurveys.com/surveydone?st=21&transaction_id';

interface MambaAddVendorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: (vendor: string) => void;
}

const MambaAddVendorModalInner = dynamic(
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
      } = lib;

      return function MambaAddVendorModalInner({
        open,
        onOpenChange,
        onAdded,
      }: MambaAddVendorModalProps) {
        const { showToast } = useWuShowToast();
        const [newName, setNewName] = useState('');
        const [links, setLinks] = useState<MambaRedirectLinks>(EMPTY_LINKS);

        useEffect(() => {
          if (!open) return;
          setNewName('');
          setLinks(EMPTY_LINKS);
        }, [open]);

        const canAdd =
          newName.trim().length > 0 &&
          MAMBA_REDIRECT_LINK_LABELS.every((item) => links[item.key].trim().length > 0);

        function handleAdd() {
          const result = addMambaVendor(newName, links);
          if (!result.ok) {
            showToast({ message: result.message, variant: 'error' });
            return;
          }
          onAdded(result.vendor);
          onOpenChange(false);
          showToast({
            message: result.created ? 'Vendor added.' : 'Vendor already in the list.',
            variant: 'success',
          });
        }

        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant="action" size="lg">
            <WuModalHeader>Add vendor</WuModalHeader>
            <WuModalContent>
              <p className="mb-4 text-sm text-[#54606b]">
                Enter the vendor name and the four redirect links used for this vendor.
              </p>
              <div className="space-y-3">
                <WuInput
                  Label="Vendor name"
                  labelPosition="top"
                  variant="outlined"
                  value={newName}
                  onChange={(event) => setNewName(event.target.value)}
                  className="w-full"
                  placeholder="Vendor name"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  {MAMBA_REDIRECT_LINK_LABELS.map((item) => (
                    <WuInput
                      key={item.key}
                      Label={`${item.label} redirect`}
                      labelPosition="top"
                      variant="outlined"
                      value={links[item.key]}
                      onChange={(event) =>
                        setLinks((current) => ({ ...current, [item.key]: event.target.value }))
                      }
                      className="w-full"
                      placeholder={VENDOR_REDIRECT_EXAMPLE_ENTER}
                    />
                  ))}
                </div>
                <div className="rounded-md border border-[#e0e4e8] bg-[#f7f9fb] p-3 text-sm text-[#54606b]">
                  <p className="font-medium text-[#1a2340]">Note</p>
                  <p className="mt-1">
                    Add only the vendor redirect URL with the vendor’s variable used to pass the IDs.
                    Do not add the QuestionPro variable.
                  </p>
                  <p className="mt-2">
                    For example, if the redirect URL that needs to be integrated under Survey Finish
                    options as Complete is{' '}
                    <code className="break-all font-mono text-xs text-[#1a2340]">
                      {VENDOR_REDIRECT_EXAMPLE_FULL}
                    </code>
                    , enter only{' '}
                    <code className="break-all font-mono text-xs text-[#1a2340]">
                      {VENDOR_REDIRECT_EXAMPLE_ENTER}
                    </code>
                    .
                  </p>
                </div>
              </div>
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color="primary" onClick={handleAdd} disabled={!canAdd}>
                Add vendor
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

export function MambaAddVendorModal(props: MambaAddVendorModalProps) {
  return <MambaAddVendorModalInner {...props} />;
}

export function MambaVendorSelect({
  value,
  onChange,
  disabled = false,
  className = 'w-full',
  hideLabel = false,
  onRequestAdd,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  className?: string;
  hideLabel?: boolean;
  onRequestAdd?: () => void;
}) {
  const [selectKey, setSelectKey] = useState(0);
  const selectedValues = normalizeMambaVendors(value);
  const options = mambaVendorSelectOptions();

  const selected = options.filter(
    (item) => item.value !== MAMBA_ADD_VENDOR_VALUE && selectedValues.includes(item.value),
  ) as unknown as Record<string, unknown>[];

  function handleSelect(item: unknown) {
    const items = (Array.isArray(item) ? item : item ? [item] : []) as { value: string }[];
    const requestedAdd = items.some((entry) => entry.value === MAMBA_ADD_VENDOR_VALUE);
    const next = normalizeMambaVendors(
      items.map((entry) => entry.value).filter((entry) => entry !== MAMBA_ADD_VENDOR_VALUE),
    );
    if (requestedAdd) {
      setSelectKey((key) => key + 1);
      onChange(next);
      onRequestAdd?.();
      return;
    }
    onChange(next);
  }

  return (
    <WuSelect
      key={selectKey}
      multiple
      data={options as unknown as Record<string, unknown>[]}
      accessorKey={{ value: 'value', label: 'label' }}
      value={selected}
      onSelect={(item) => {
        if (disabled) return;
        queueMicrotask(() => handleSelect(item));
      }}
      Label={hideLabel ? undefined : 'Vendors'}
      labelPosition="top"
      variant="outlined"
      className={className}
      disabled={disabled}
      placeholder="Select vendors"
    />
  );
}

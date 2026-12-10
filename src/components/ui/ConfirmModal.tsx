'use client';

import dynamic from 'next/dynamic';

interface ConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  variant?: 'action' | 'critical';
  onConfirm: () => void;
}

const ConfirmModalInner = dynamic(
  () =>
    import('@npm-questionpro/wick-ui-lib').then((lib) => {
      const {
        WuModal,
        WuModalHeader,
        WuModalContent,
        WuModalFooter,
        WuModalClose,
        WuButton,
      } = lib;

      return function ConfirmModalInner({
        open,
        onOpenChange,
        title,
        description,
        confirmLabel = 'Confirm',
        variant = 'action',
        onConfirm,
      }: ConfirmModalProps) {
        function handleConfirm() {
          onConfirm();
          onOpenChange(false);
        }

        return (
          <WuModal open={open} onOpenChange={onOpenChange} variant={variant} size="sm">
            <WuModalHeader>{title}</WuModalHeader>
            <WuModalContent>
              <p className="text-sm text-gray-600">{description}</p>
            </WuModalContent>
            <WuModalFooter>
              <WuModalClose variant="secondary">Cancel</WuModalClose>
              <WuButton color={variant === 'critical' ? 'error' : 'primary'} onClick={handleConfirm}>
                {confirmLabel}
              </WuButton>
            </WuModalFooter>
          </WuModal>
        );
      };
    }),
  { ssr: false },
);

export function ConfirmModal(props: ConfirmModalProps) {
  return <ConfirmModalInner {...props} />;
}

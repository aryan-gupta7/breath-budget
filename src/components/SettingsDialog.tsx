import { clearAll } from '../data/cache.js';
import { Modal } from './Modal.js';
import { Button } from './ui/Button.js';

export default function SettingsDialog({
  open,
  onClose,
  onCleared,
}: {
  open: boolean;
  onClose: () => void;
  onCleared: () => void;
}) {
  return (
    <Modal id="settings" open={open} onClose={onClose} title="Settings">
      <div className="prose">
        <p>
          Your household and place are saved in this browser only, so you do not have to enter them
          again.
        </p>
        <Button
          type="button"
          variant="danger"
          onClick={() => {
            try {
              clearAll(window.localStorage);
              window.sessionStorage.clear();
            } catch {
              /* ignore */
            }
            onCleared();
            onClose();
          }}
        >
          Clear my data
        </Button>
      </div>
    </Modal>
  );
}

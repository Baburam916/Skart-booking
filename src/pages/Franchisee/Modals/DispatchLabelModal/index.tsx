import { Dialog } from "../../../../base-components/Headless";
import Button from "../../../../base-components/Button";
import Lucide from "../../../../base-components/Lucide";

interface DispatchLabelModalProps {
  open: boolean;
  onClose: () => void;
  dispatchLabelUrl: any;
}

const DispatchLabelModal: React.FC<DispatchLabelModalProps> = ({
  open,
  onClose,
  dispatchLabelUrl,
}) => {
  // console.log(dispatchLabelUrl);

  return (
    <Dialog staticBackdrop open={open} onClose={onClose} size="lg">
      <Dialog.Panel>
        <Dialog.Title className="flex justify-between">
          <h2 className="mr-auto text-base font-medium">Dispatch Label</h2>
          <Lucide
            icon="XCircle"
            className="w-5 h-5 cursor-pointer hover:text-red-500"
            onClick={onClose}
          />
        </Dialog.Title>
        <Dialog.Description>
          {dispatchLabelUrl && (
            <iframe
              src={dispatchLabelUrl}
              title="Dispatch Label"
              width="100%"
              height="640"
              
            />
          )}
        </Dialog.Description>
      
      </Dialog.Panel>
    </Dialog>
  );
};

export default DispatchLabelModal;

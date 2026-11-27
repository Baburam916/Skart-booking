import { Dialog } from "../../../../base-components/Headless";
import Lucide from "../../../../base-components/Lucide";
import LoadingIcon from "../../../../base-components/LoadingIcon";

interface ShipperConsigneeDetailsModalProps {
  open: boolean;
  onClose: () => void;
  loading: boolean;
  data: any;
}

const DetailRow = ({ label, value }: { label: string; value: any }) => (
  <div className="col-span-12 sm:col-span-6 border-b border-[#eee] py-2 px-2">
    <h2 className="text-[12px] uppercase text-[#4C4C4C]">{label}</h2>
    <p className="font-bold text-sm break-words">{value || "-"}</p>
  </div>
);

const ShipperConsigneeDetailsModal: React.FC<
  ShipperConsigneeDetailsModalProps
> = ({ open, onClose, loading, data }) => {
  const shipper = Array.isArray(data?.shipper_data)
    ? data?.shipper_data?.[0]
    : data?.shipper_data;
  const consignee = Array.isArray(data?.consignee_data)
    ? data?.consignee_data?.[0]
    : data?.consignee_data;

  return (
    <Dialog staticBackdrop open={open} onClose={onClose} size="xl">
      <Dialog.Panel className="mt-4">
        <Dialog.Title className="flex justify-between">
          <h2 className="mr-auto text-base font-medium">
            Shipper &amp; Consignee Details
          </h2>
          <Lucide
            icon="XCircle"
            className="w-5 h-5 cursor-pointer"
            onClick={onClose}
          />
        </Dialog.Title>
        <Dialog.Description className="overflow-y-auto max-h-[70vh]">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <LoadingIcon
                icon="puff"
                color="#EFB847"
                className="w-10 h-10"
              />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-6">
                <h3 className="font-bold text-base text-mustard uppercase mb-2">
                  Shipper Details
                </h3>
                <div className="grid grid-cols-12 rounded-lg border border-[#f1de8f] bg-[#fffdf8] overflow-hidden">
                  <DetailRow label="Name" value={shipper?.shipper_name} />
                  <DetailRow
                    label="Company Name"
                    value={shipper?.company_name}
                  />
                  <DetailRow label="Mobile No" value={shipper?.mobile_no} />
                  <DetailRow label="Email" value={shipper?.email_id} />
                  <DetailRow
                    label="Address"
                    value={
                      [shipper?.street_address, shipper?.gst_registered_address]
                        .filter(Boolean)
                        .join(", ") || "-"
                    }
                  />
                  <DetailRow label="City" value={shipper?.city_name} />
                  <DetailRow label="State" value={shipper?.state} />
                  <DetailRow label="Pincode" value={shipper?.pincode} />
                  <DetailRow label="GSTIN" value={shipper?.gstin} />
                  <DetailRow
                    label="Shipper Code"
                    value={shipper?.shipper_code}
                  />
                </div>
              </div>

              <div className="col-span-12 md:col-span-6">
                <h3 className="font-bold text-base text-green-600 uppercase mb-2">
                  Consignee Details
                </h3>
                <div className="grid grid-cols-12 rounded-lg border border-[#C7E9CC] bg-[#f6fff5] overflow-hidden">
                  <DetailRow label="Name" value={consignee?.first_name} />
                  <DetailRow
                    label="Company Name"
                    value={consignee?.company_name}
                  />
                  <DetailRow label="Mobile No" value={consignee?.mobile_no} />
                  <DetailRow label="Email" value={consignee?.email_id} />
                  <DetailRow
                    label="Address"
                    value={
                      [consignee?.address1, consignee?.address2]
                        .filter(Boolean)
                        .join(", ") || "-"
                    }
                  />
                  <DetailRow label="City" value={consignee?.city} />
                  <DetailRow
                    label="State"
                    value={consignee?.state_name || consignee?.state}
                  />
                  <DetailRow
                    label="Pincode"
                    value={
                      consignee?.domestic_pincode ||
                      consignee?.international_zipcode
                    }
                  />
                </div>
              </div>
            </div>
          )}
        </Dialog.Description>
      </Dialog.Panel>
    </Dialog>
  );
};

export default ShipperConsigneeDetailsModal;

import { Dialog } from "../../../../base-components/Headless";
import Table from "../../../../base-components/Table";
import Lucide from "../../../../base-components/Lucide";
import Tippy from "../../../../base-components/Tippy";
import { indianFormat } from "../../../../utils";
import { useFranchisee } from "../../../../ContextProvider/FranchiseeContext";
import PriceDetailImg from "../../../../assets/images/price_detail.png";

interface PriceDetailsModalProps {
  open: boolean;
  priceDetailsData?: any;
  odcData?: any;
  onClose: () => void;
  currencySymbol?: any;
}

const PriceDetailsModal: React.FC<PriceDetailsModalProps> = ({
  open,
  priceDetailsData,
  odcData,
  onClose,
  currencySymbol,
}) => {
  const { isOverseas } = useFranchisee();

  const filteredCharges =
    priceDetailsData?.selling_charges.length > 0
      ? priceDetailsData?.selling_charges?.filter(
          (elem: any) => ![1, 7, 28, 5].includes(elem.charge_id) && elem.type != 6
        )
      : [];

  const odcAmount =
    priceDetailsData?.selling_charges?.find((ele) => ele.charge_id == "5")
      ?.charge_amount_show || 0;

  return (
    <Dialog staticBackdrop open={open} onClose={onClose}>
      <Dialog.Panel>
        <Dialog.Title className="flex justify-between">
          <div className="flex " >
            <i className="border-r b-l-2 border-[#f1de8f] pr-[6px]"><img src={PriceDetailImg} alt="" className="w-[26px] h-[34px]  " /></i>
            <aside className="ml-2 leading-[14px]">
              <h2 className=" text-base font-bold mt-[1px] leading-[17px]">Price in Detail</h2>
              {isOverseas != "1" ? (
                <p className="text-red-500 text-sm font-medium leading-[17px]">
                  * The prices shown here are exclusive of GST
                </p>
              ) : null}
            </aside>
          </div>
          <Lucide
            icon="XCircle"
            className="w-6 h-6 cursor-pointer text-red-400 hover:text-red-600"
            onClick={onClose}
          />
        </Dialog.Title>
        <Dialog.Description className="grid grid-cols-24 gap-4 gap-y-3">
          <Table bordered hover className="border text-left w-full border-[#fff] border-separate border-spacing-y-0">
            <Table.Thead className=" text-left">
              <Table.Tr className="border p-1 space-y-1">
                <Table.Th className="font-medium px-[5px] py-[4px] whitespace-nowrap border  rounded-tl-lg  border-[#f1de8f] bg-[#fffae5] text-mustard border-b-0 border-r-0 ">PARTICULARS</Table.Th>
                <Table.Th className="font-medium px-[5px] py-[4px] whitespace-nowrap border  rounded-tr-lg  border-[#f1de8f] bg-[#fffae5] text-mustard border-b-0 text-right">
                  CHARGES {currencySymbol}
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody className=" text-left">
              <Table.Tr className="border cursor-pointer p-1">
                {" "}
                <Table.Td className=" px-[5px] py-[4px]  border border-b-0 border-r-0  bg-[#fffdf8]">FREIGHT</Table.Td>
                <Table.Td className=" px-[5px] py-[4px]  border border-b-0  bg-[#fffdf8] text-right">
                  {priceDetailsData?.selling_charges?.length > 0 &&
                    indianFormat(
                      Number(
                        priceDetailsData.selling_charges.find(
                          (ele) => ele.charge_id == "1",
                        )?.charge_amount_show || 0,
                      ),
                    )}{" "}
                  /-
                </Table.Td>
              </Table.Tr>
              <Table.Tr className="border cursor-pointer p-1">
                <Table.Td className="px-[5px] py-[4px]  border border-b-0 border-r-0  bg-[#fffdf8]">
                  EMERGENCY CHARGE
                </Table.Td>
                <Table.Td className="px-[5px] py-[4px]  border border-b-0  bg-[#fffdf8] text-right">
                  {priceDetailsData?.selling_charges?.length > 0 &&
                    indianFormat(
                      Number(
                        priceDetailsData.selling_charges.find(
                          (ele) => ele.charge_id == "7",
                        )?.charge_amount_show || 0,
                      ),
                    )}{" "}
                  /-
                </Table.Td>
              </Table.Tr>
              <Table.Tr className="border cursor-pointer p-1">
                {" "}
                <Table.Td className="px-[5px] py-[4px]  border border-b-0 border-r-0  bg-[#fffdf8]">
                  FUEL SURCHARGE
                </Table.Td>
                <Table.Td className="px-[5px] py-[4px]  border border-b-0  bg-[#fffdf8] text-right">
                  {priceDetailsData?.selling_charges?.length > 0 &&
                    indianFormat(
                      Number(
                        priceDetailsData.selling_charges.find(
                          (ele) => ele.charge_id == "28",
                        )?.charge_amount_show || 0,
                      ),
                    )}{" "}
                  /-
                </Table.Td>
              </Table.Tr>
              {odcData && odcData?.length > 0 && Number(odcAmount) > 0 && (
                <Table.Tr className="border cursor-pointer p-1 text-left">
                  <Tippy
                    content={odcData
                      ?.filter(
                        (ele) => ele?.length >= priceDetailsData?.odc_limit,
                      )
                      ?.map((ele) => `${ele?.item} `)
                      .join(", ")}
                    className="w-full"
                    options={{
                      placement: "top",
                    }}
                  >
                    <Table.Td
                      className="px-[5px] py-[4px]  border border-b-0 border-r-0  bg-[#fffdf8]"
                    >
                      ODD DIMENSION CHARGES
                    </Table.Td>
                  </Tippy>
                  <Table.Td className="px-[5px] py-[4px]  border border-b-0  bg-[#fffdf8] text-right">
                    {priceDetailsData?.selling_charges?.length > 0 &&
                      indianFormat(
                        Number(
                          priceDetailsData.selling_charges.find(
                            (ele) => ele.charge_id == "5",
                          )?.charge_amount_show || 0,
                        ),
                      )}{" "}
                    /-
                  </Table.Td>
                </Table.Tr>
              )}
              {filteredCharges &&
                filteredCharges.length > 0 &&
                filteredCharges?.map(
                  (elem, index) =>
                    elem?.charge_amount_show != 0 &&
                    elem?.charge_id != 5 && (
                      <Table.Tr
                        className="border text-left cursor-pointer p-1"
                        key={index}
                      >
                        <Table.Td
                          className={` px-[5px] py-[4px]  border border-b-0  border-r-0  bg-[#fffdf8] ${elem?.charge_name ? "" : " px-[5px] py-[4px]  border border-b-0  border-r-0  bg-[#fffdf8] "
                            }`}
                        >
                          {elem?.charge_name ? elem?.charge_name : "- - - - -"}
                        </Table.Td>
                        <Table.Td className=" px-[5px] py-[4px]  border border-b-0   bg-[#fffdf8] text-right">
                          {indianFormat(Number(elem?.charge_amount_show || 0))}{" "}
                          /-
                        </Table.Td>
                      </Table.Tr>
                    ),
                )}

              <Table.Tr className="border p-1">
                <Table.Td className=" px-[5px] py-[4px] rounded-bl-lg  border  border-r-0  bg-[#fffdf8] font-bold ">TOTAL</Table.Td>
                <Table.Td className=" px-[5px] py-[4px] rounded-br-lg  border    bg-[#fffdf8] font-bold text-right">
                  {indianFormat(
                    Number(priceDetailsData?.grand_total_without_gst_show || 0),
                  )}{" "}
                  /-
                </Table.Td>
              </Table.Tr>
            </Table.Tbody>
          </Table>
        </Dialog.Description>
      </Dialog.Panel>
    </Dialog>
  );
};

export default PriceDetailsModal;

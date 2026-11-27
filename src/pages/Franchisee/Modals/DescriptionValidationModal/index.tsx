import { Dialog } from "../../../../base-components/Headless";
import Button from "../../../../base-components/Button";
import Lucide from "../../../../base-components/Lucide";
import Table from "../../../../base-components/Table";
import { Pencil } from "lucide-react";

interface DescriptionValidationModalProps {
  open: boolean;
  onClose: () => void;
  data: any;
  error: any;
  setCurrentStep: (step: number) => void;
  setCurrentFaq: (index: number) => void;
  setIgnoreValidation: (bool: boolean) => void;
  setDimensionPreview: (bool: boolean) => void;
  setIsEditDimension: (bool: boolean) => void;
  setEditDimensionData: any;
  setEditIndex: any;
  dimensionData: any;
}

const DescriptionValidationModal: React.FC<DescriptionValidationModalProps> = ({
  open,
  onClose,
  data,
  error,
  setCurrentStep,
  setCurrentFaq,
  setIgnoreValidation,
  setDimensionPreview,
  setIsEditDimension,
  setEditDimensionData,
  setEditIndex,
  dimensionData,
}) => {
  return (
    <Dialog staticBackdrop open={open} onClose={onClose} size="lg">
      <Dialog.Panel>
        <Dialog.Title className="flex justify-between">
          <h2 className="mr-auto text-base font-medium">
            Description Validation
          </h2>
          <Lucide
            icon="XCircle"
            className="w-5 h-5 cursor-pointer hover:text-red-500"
            onClick={onClose}
          />
        </Dialog.Title>
        <Dialog.Description className="space-y-4">
          {/* Warning Header */}
          <div className="rounded-lg bg-[#fffbeb] p-1 px-2 flex items-center border border-[#fbe283] gap-2">
            <i className="bg-[#FFEEC5] rounded-full p-1  w-[39px] h-[35px] not-italic font-bold text-[22px] flex items-center justify-center text-[#f39400]">
              !
            </i>
            <aside>
              <h3 className="font-bold text-[15px] text-[#f39400] ">
                Attention
              </h3>
              <p className="text-[#604612] text-[13px] leading-[15px]">
                Description you have entered is vague and does not comply with
                U.S. Customs.
              </p>
            </aside>
          </div>

          {/* Table Wrapper */}
          <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white shadow-sm">
            <Table className="text-left w-full text-sm text-gray-700 border-separate border-spacing-y-1">
              <Table.Thead className="bg-mustard text-white">
                <Table.Tr className="text-center">
                  <Table.Th className="font-medium border-b-2  p-2 whitespace-nowrap rounded-l-[5px] bg-mustard uppercase">
                    SR. NO.
                  </Table.Th>
                  <Table.Th className="font-medium border-b-2  p-2 whitespace-nowrap rounded-l-[5px] bg-mustard uppercase">
                    Invalid Description
                  </Table.Th>
                  <Table.Th className="font-medium border-b-2  p-2 whitespace-nowrap rounded-r-[5px] bg-mustard uppercase">
                    Update
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>

              <Table.Tbody>
                {data?.shipment_type == "2" ? (
                  <Table.Tr className="hover:bg-gray-50 transition">
                    <Table.Td className="border-y  border-l border-[#fdecca] p-2 text-[13px] bg-[#fffcf5] rounded-l-[5px] group-hover:border-[#e2eaf2] group-hover:bg-[#f9fbfd] text-right">
                      1.
                    </Table.Td>
                    <Table.Td className="border-y  border-l border-[#fdecca] p-2 text-[13px] bg-[#fffcf5] rounded-l-[5px] group-hover:border-[#e2eaf2] group-hover:bg-[#f9fbfd]">
                      <p className="leading-[18px]"> {data?.description}</p>
                    </Table.Td>
                    <Table.Td className="border-y  border-[#fdecca] border-r p-1 text-[13px]  bg-[#fffcf5]  rounded-r-[5px] border-l-[1px] text-center  group-hover:border-[#e2eaf2]  group-hover:bg-[#f9fbfd] ">
                      <button
                        className="rounded-full p-1 bg-mustard w-[30px] h-[30px] flex items-center justify-center  text-center mx-auto group-hover:bg-[#9d9d9d] border-[#fff] border-2 group-hover:shadow-[0_0px_5px_#f1f1f1] shadow-[0_0px_5px_#ffd98a]"
                        onClick={() => {
                          setCurrentStep(1);
                          setCurrentFaq(1);
                          onClose();
                        }}
                      >
                        <Pencil className="w-[16px] h-[16px] text-white" />
                      </button>
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  error?.map((item: any, index: number) => (
                    <Table.Tr
                      key={index}
                      className="hover:bg-gray-50 transition"
                    >
                      <Table.Td className="border-y  border-l border-[#fdecca] p-2 text-[13px] bg-[#fffcf5] rounded-l-[5px] group-hover:border-[#e2eaf2] group-hover:bg-[#f9fbfd] text-right">
                        {index + 1}.
                      </Table.Td>
                      <Table.Td className="border-y  border-l border-[#fdecca] p-2 text-[13px] bg-[#fffcf5] rounded-l-[5px] group-hover:border-[#e2eaf2] group-hover:bg-[#f9fbfd]">
                        <p className="leading-[18px]"> {item?.description}</p>
                      </Table.Td>
                      <Table.Td className="border-y  border-[#fdecca] border-r p-1 text-[13px]  bg-[#fffcf5]  rounded-r-[5px] border-l-[1px] text-center  group-hover:border-[#e2eaf2]  group-hover:bg-[#f9fbfd] ">
                        <button
                          className="rounded-full p-1 bg-mustard w-[30px] h-[30px] flex items-center justify-center  text-center mx-auto group-hover:bg-[#9d9d9d] border-[#fff] border-2 group-hover:shadow-[0_0px_5px_#f1f1f1] shadow-[0_0px_5px_#ffd98a]"
                          onClick={() => {
                            setIsEditDimension(true);
                            setEditDimensionData(dimensionData[item?.index]);
                            setEditIndex(item?.index);
                            setCurrentStep(1);
                            setCurrentFaq(1);
                            onClose();
                            setDimensionPreview(true);
                          }}
                        >
                          <Pencil className="w-[16px] h-[16px] text-white" />
                        </button>
                      </Table.Td>
                    </Table.Tr>
                  ))
                )}
              </Table.Tbody>
            </Table>
          </div>
        </Dialog.Description>
        <Dialog.Footer>
          <Button
            type="button"
            className="text-white bg-green-400 border-none"
            onClick={() => {
              setIgnoreValidation(true);
              onClose();
            }}
          >
            PROCEED WITHOUT UPDATION
          </Button>
        </Dialog.Footer>
      </Dialog.Panel>
    </Dialog>
  );
};

export default DescriptionValidationModal;

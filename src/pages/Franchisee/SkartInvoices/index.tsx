import React, { useState, useEffect } from "react";
import Table from "../../../base-components/Table";
import {
  FormInput,
  FormLabel,
  FormSelect,
} from "../../../base-components/Form";
import Lucide from "../../../base-components/Lucide";
import Button from "../../../base-components/Button";
import { useAlert } from "../../../ContextProvider/AlertContext";
import CommonPagination from "../Pagination";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { downloadAttachment, indianFormat, useDebounce } from "../../../utils";
import {
  getCurrencyApi,
  getSkartInvoicesApi,
} from "../../../AllServices/config.service";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import IsLoading from "../../../components/isLoading/isLoading";
import { FileText, User } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

const Index: React.FC = () => {
  const [invoiceData, setInvoiceData] = useState([]);
  const [page, setPage] = useState<number>(1);
  const [totalpages, setTotalPages] = useState<number>(1);
  const { showAlert } = useAlert();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [invoiceType, setInvoiceType] = useState<number>(1);
  const { currencyId, isOverseas } = useFranchisee();

  const [currencyData, setCurrencyData] = useState([]);

  const handlePagechange = (e: number) => {
    setPage(e);
  };

  const getData = async () => {
    setIsLoading(true);
    try {
      const response: any = await getSkartInvoicesApi(
        invoiceType,
        debouncedSearch.trim(),
        10,
        search ? 0 : page - 1,
      );
      setInvoiceData(response?.data?.data);
      setTotalPages(response?.data?.pages);
    } catch (error) {
      showAlert("Something went wrong", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [invoiceType, page, debouncedSearch]);

  useEffect(() => {
    getCurrencyApi().then((res) => setCurrencyData(res?.data?.data));
  }, []);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <>
      <div className="w-full mt-2 mb-4">
        <div
          className="mt-1 w-full bg-white rounded-[10px]  border border-white"
          data-aos="fade-up"
        >
          <div className=" w-full py-2  px-3 border-b border-white commonGradientBooking  rounded-t-[10px]">
            <div className="block lg:flex items-center justify-between w-full z-[4]  relative">
              <div>
                <div className="flex items-center gap-2 mb-2 lg:mb-0">
                  <i className=" w-[25px] h-[25px]  rounded-lg flex items-center justify-center bg-mustard">
                    <FileText className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    View Bills
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2 lg:p-3 bg-[#fff9ed] " data-aos="fade-up">
            <div className="grid  grid-cols-12 gap-2 w-full">
              <div className="col-span-12 lg:col-span-3 ">
                <FormSelect
                  className="w-full"
                  value={invoiceType}
                  onChange={(e) => {
                    setInvoiceType(Number(e.target.value));
                    setPage(1);
                  }}
                >
                  <option value={1}>E-Invoice</option>
                  <option value={0}>Invoice</option>
                </FormSelect>
              </div>
              <div className="col-span-12 lg:col-span-3 ">
                {" "}
                <FormInput
                  type="text"
                  placeholder="Enter Bill No."
                  value={search}
                  className="w-full"
                  onChange={(e) => setSearch(e.target.value.replace(/\s/g, ""))}
                />
              </div>
              <div className="col-span-12 lg:col-span-3 ">
                <Button
                  className="rounded-lg px-3 py-2 bg-red-500 hover:bg-red-600 text-white border-none"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                >
                  RESET
                </Button>
              </div>
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="w-full z-[0] relative" data-aos="fade-up">
              <div className="">
                {invoiceData?.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table className="table table-text-small mb-0 border">
                      <Table.Thead className="thead-primary table-sorting bg-mustard">
                        <Table.Tr className="text-center text-white">
                          <Table.Th className="whitespace-nowrap border">
                            SR.NO.
                          </Table.Th>
                          <Table.Th className="whitespace-nowrap border">
                            BILL NO
                          </Table.Th>
                          <Table.Th className="whitespace-nowrap border">
                            INVOICE DATE
                          </Table.Th>
                          <Table.Th className="whitespace-wrap border">
                            PERIOD
                          </Table.Th>
                          <Table.Th className="whitespace-nowrap border">
                            OUTSTANDING{" "}
                            {isOverseas && currencyId
                              ? `(${
                                  (
                                    currencyData?.find(
                                      (item) => item?.id == currencyId,
                                    ) ??
                                    currencyData?.find((item) => item?.id == 24)
                                  )?.symbol || " "
                                })`
                              : "(₹)"}
                          </Table.Th>
                          {/* <Table.Th className="whitespace-nowrap border">
                    Credit Note,Debit Note & Additional Invoice
                  </Table.Th> */}
                          <Table.Th className="whitespace-nowrap border">
                            SUMMARY
                          </Table.Th>
                        </Table.Tr>
                      </Table.Thead>
                      <Table.Tbody>
                        {invoiceData?.map((data, index) => (
                          <Table.Tr
                            key={index}
                            className={`text-left intro-x  `}
                          >
                            <Table.Td className="border text-right">
                              {" "}
                              {search
                                ? index + 1
                                : (page - 1) * 10 + (index + 1)}
                              .
                            </Table.Td>
                            <Table.Td className="border">
                              {data?.bill_no || "N.A."}
                            </Table.Td>
                            <Table.Td className="border">
                              {data?.invoice_date || "N.A."}
                            </Table.Td>

                            <Table.Td className="border whitespace-wrap">
                              {/* {data?.from_date && data?.to_date
                        ? `${data?.from_date} - ${data?.to_date}`
                        : "N.A."} */}
                              {data?.from_date && data?.to_date ? (
                                <>
                                  <span className="whitespace-nowrap">
                                    {data?.from_date}
                                  </span>{" "}
                                  to{" "}
                                  <span className="whitespace-nowrap">
                                    {data?.to_date}
                                  </span>
                                </>
                              ) : (
                                "N.A."
                              )}
                            </Table.Td>

                            <Table.Td className="border text-right">
                              {indianFormat(data?.inv_balance_amount) || "N.A."}
                            </Table.Td>
                            {/* <Table.Td className="border">
                      <div>
                        <div className="flex item-center gap-4 my-2">
                          <FormSelect formSelectSize="sm" className="h-8">
                            <option>Invoice No.</option>
                          </FormSelect>
                          <Button
                            variant="linkedin"
                            size="sm"
                            className="h-8 whitespace-nowrap"
                          >
                            Debit Note
                          </Button>
                        </div>
                        <div className="flex item-center gap-4 my-2">
                          <FormSelect formSelectSize="sm" className="h-8">
                            <option>Invoice No.</option>
                          </FormSelect>
                          <Button
                            variant="linkedin"
                            size="sm"
                            className="h-8 whitespace-nowrap"
                          >
                            Additional Invoice
                          </Button>
                        </div>
                        <div className="flex item-center gap-4 my-2">
                          <FormSelect formSelectSize="sm" className="h-8">
                            <option>Invoice No.</option>
                          </FormSelect>
                          <Button
                            variant="linkedin"
                            size="sm"
                            className="h-8 whitespace-nowrap"
                          >
                            Credit Note
                          </Button>
                        </div>
                      </div>
                    </Table.Td> */}
                            <Table.Td className="border p-0">
                              <div className="flex justify-center">
                                {/* <Button rounded variant="twitter" className="mb-2 mr-1">
                          <Lucide icon="Eye" className="w-10 h-5" />
                        </Button> */}

                                <Lucide
                                  icon="Eye"
                                  className="w-8 h-8 cursor-pointer stroke-2.5 text-mustard"
                                  onClick={() =>
                                    downloadAttachment(
                                      isOverseas == 1
                                        ? data?.currency_invoice_pdf
                                        : data?.invoice_pdf ||
                                            data?.invoice_pdf,
                                      "invoice",
                                    )
                                  }
                                />
                              </div>
                            </Table.Td>
                          </Table.Tr>
                        ))}
                      </Table.Tbody>
                    </Table>
                  </div>
                ) : isLoading ? (
                  <IsLoading />
                ) : (
                  <p className="text-gray-400 text-center">No Data Found!</p>
                )}

                {/* BEGIN: Pagination */}

                {invoiceData?.length > 0 && (
                  <CommonPagination
                    totalpages={totalpages}
                    onPageChange={handlePagechange}
                    page={page}
                  />
                )}
                {/* END: Pagination */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Index;

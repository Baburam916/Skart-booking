import React, { useState, useEffect } from "react";
import Table from "../../../base-components/Table";
import {
  getCurrencyApi,
  getWalletRechargeHistoryApi,
} from "../../../AllServices/config.service";
import { formatDate, indianFormat, useDebounce } from "../../../utils";
import Tippy from "../../../base-components/Tippy";
import { useAlert } from "../../../ContextProvider/AlertContext";
import CommonPagination from "../Pagination";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { FormInput } from "../../../base-components/Form";
import Button from "../../../base-components/Button";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import IsLoading from "../../../components/isLoading/isLoading";
import { User, Wallet } from "lucide-react";

import AOS from "aos";
import "aos/dist/aos.css";

const Index: React.FC = () => {
  const [rechargeData, setRechargeData] = useState([]);
  const [page, setPage] = useState<number>(1);
  const [totalpages, setTotalPages] = useState<number>(1);
  const { showAlert } = useAlert();
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [currencyData, setCurrencyData] = useState([]);
  const { currencyId, isOverseas } = useFranchisee();

  const handlePagechange = (e: number) => {
    setPage(e);
  };

  const getData = async () => {
    setIsLoading(true);
    try {
      const response: any = await getWalletRechargeHistoryApi(
        debouncedSearch.trim(),
        20,
        page - 1,
      );
      setRechargeData(response?.data?.data);
      setTotalPages(response?.data?.pages);
    } catch (error) {
      showAlert("Something went wrong", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [page, debouncedSearch]);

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
                    <Wallet className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Wallet Recharge History
                  </h4>
                </div>
              </div>

              <div className="flex items-center" data-aos="fade-up">
                <div className="">
                  <div className="block md:flex w-full items-end">
                    <FormInput
                      type="text"
                      placeholder="Enter Utr No. / Skart Ref. No."
                      value={search}
                      className="w-full lg:w-[300px] border-none h-[35px] rounded-md"
                      onChange={(e) => {
                        setSearch(e.target.value.replace(/\s/g, ""));
                        setPage(1);
                      }}
                    />
                    <Button
                      className="md:w-1/3 w-full  h-[35px] rounded-md border-none bg-red-500 hover:bg-red-600 text-white md:ml-4 ml-0 mt-3 md:mt-0"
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
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="w-full z-[0] relative" data-aos="fade-up">
              {rechargeData?.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table className="table table-text-small mb-0 border">
                    <Table.Thead
                      variant="dark"
                      className="thead-primary table-sorting bg-mustard"
                    >
                      <Table.Tr className="text-center ">
                        <Table.Th className="whitespace-nowrap border">
                          SR.NO.
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          {isOverseas
                            ? "TRANSACTION ID/SKART REF. NO"
                            : "UTRNO/SKART REF. NO"}
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          {isOverseas ? "TRANSACTION DATE" : "UTRN DATE"}
                        </Table.Th>
                        {isOverseas ? (
                          <Table.Th className="whitespace-nowrap border">
                            SWIFT CODE
                          </Table.Th>
                        ) : null}
                        <Table.Th className="whitespace-nowrap border">
                          AMOUNT{" "}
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
                        <Table.Th className="whitespace-nowrap border">
                          REQUEST DATE
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          APPROVAL DATE
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          REJECTED DATE
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          STATUS
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          PAYMENT TYPE
                        </Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {rechargeData?.map((data, index) => (
                        <Table.Tr key={index} className={`text-left intro-x`}>
                          <Table.Td className="border whitespace-nowrap text-right">
                            {search ? index + 1 : (page - 1) * 20 + (index + 1)}
                            .
                          </Table.Td>
                          <Table.Td className="border whitespace-nowrap">{`${
                            data?.utr_no ? data?.utr_no + " /" : ""
                          } ${data?.ref_no}`}</Table.Td>
                          <Table.Td className="border whitespace-nowrap">
                            {data?.utrn_date || "-"}
                          </Table.Td>
                          {isOverseas ? (
                            <Table.Td className="border whitespace-nowrap">
                              {data?.transaction_id || "-"}
                            </Table.Td>
                          ) : null}
                          <Table.Td className="border whitespace-nowrap text-right">
                            {indianFormat(data?.recharge_amount) || "-"}
                          </Table.Td>
                          <Table.Td className="border whitespace-nowrap">
                            {formatDate(data?.initiate_datetime)}
                          </Table.Td>
                          <Table.Td
                            className={`border whitespace-nowrap ${
                              data?.approved_status == 1 ? "text-green-500" : ""
                            }`}
                          >
                            {data?.approved_status == 1
                              ? formatDate(data?.approved_datetime)
                              : "-"}
                          </Table.Td>
                          <Table.Td
                            className={`border whitespace-nowrap ${
                              data?.approved_status == 2 ? "text-red-500" : ""
                            }`}
                          >
                            {data?.approved_status == 2
                              ? formatDate(data?.approved_datetime)
                              : "-"}
                          </Table.Td>
                          <Table.Td
                            className={`border whitespace-nowrap ${
                              data?.approved_status == 1
                                ? "text-green-500"
                                : data?.approved_status == 2
                                  ? "text-red-500"
                                  : "text-yellow-500"
                            }`}
                          >
                            <Tippy
                              content={
                                data?.pay_remarks ? data?.pay_remarks : "NA"
                              }
                              options={{ placement: "top" }}
                            >
                              {data?.approved_status == 0
                                ? "Pending"
                                : data?.approved_status == 1
                                  ? "Approved"
                                  : data?.approved_status == 2
                                    ? "Rejected"
                                    : ""}
                            </Tippy>
                          </Table.Td>
                          <Table.Td className="border whitespace-nowrap">
                            <Tippy
                              content={data?.payment_mode}
                              options={{ placement: "top" }}
                            >
                              {data?.payment_method == 0
                                ? "Offline"
                                : data?.payment_method == 1
                                  ? "Online"
                                  : ""}
                            </Tippy>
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

              {rechargeData?.length > 0 && (
                <CommonPagination
                  totalpages={totalpages}
                  onPageChange={handlePagechange}
                  page={page}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Index;

import React, { useEffect, useState } from "react";
import Table from "../../../base-components/Table";
import { FormInput, FormLabel } from "../../../base-components/Form";
import { getCustomerReportsApi } from "../../../AllServices/config.service";
import { useAlert } from "../../../ContextProvider/AlertContext";
import CommonPagination from "../Pagination";
import {
  get90DaysBeforeDate,
  getCurrentDate,
  indianFormat,
} from "../../../utils";
import LoadingIcon from "../../../base-components/LoadingIcon";
import Button from "../../../base-components/Button";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";

const New: React.FC = () => {
  const { franchiseeId } = useFranchisee();
  const [reportData, setReportData] = useState([]);
  const { showAlert } = useAlert();
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState<number>(1);
  const [totalpages, setTotalPages] = useState<number>(1);
  const [offset, setOffset] = useState(0);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const handlePagechange = (e: number) => {
    setPage(e);
    setOffset(e - 1);
  };

  const getData = async () => {
    if (fromDate && toDate) {
      setIsLoading(true);
      try {
        const response = await getCustomerReportsApi(
          "booking",
          franchiseeId,
          fromDate,
          toDate,
          page - 1,
          20
        );

        if (response?.data?.status == 200) {
          if (response?.data?.data?.length > 0) {
            setReportData(response?.data?.data);
            setTotalPages(Math.ceil(response?.data?.count / 20));
          } else {
            setReportData([]);
            showAlert("No Data Found", "warning");
          }
        } else if (response?.response?.data?.status == 500) {
          setReportData([]);
          showAlert(response?.response?.data?.message, "error");
        } else {
          setReportData([]);
          showAlert("Something went wrong", "error");
        }
      } catch (error) {
        console.log(error);
        showAlert("Something went wrong", "error");
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsLoading(false);
      if (!fromDate) {
        showAlert("Please select start date", "warning");
      }
      if (!toDate) {
        showAlert("Please select end date", "warning");
      }
    }
  };

  useEffect(() => {
    if (reportData?.length > 0) {
      getData();
    }
  }, [page]);

  return (
    <div className="w-full max-w-8xl mx-auto mt-8 mb-16 p-8 md:p-10 lg:p-12 bg-white rounded-lg shadow-lg z-[0] relative">
      <div className="grid  sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4  xl:grid-cols-4  items-end gap-8 w-full">
        <div className="w-full">
          <h1 className="text-2xl font-bold ">Customer Report </h1>
        </div>
        <div className="w-full">
          <FormLabel htmlFor="modal-form-5">
            START DATE <span className="text-red-500">*</span>
          </FormLabel>
          <FormInput
            id="modal-form-5"
            type="date"
            value={fromDate}
            max={toDate}
            onChange={(e) => setFromDate(e.target.value)}
          />
        </div>{" "}
        <div className="w-full">
          <FormLabel htmlFor="modal-form-5">
            END DATE <span className="text-red-500">*</span>
          </FormLabel>
          <FormInput
            id="modal-form-5"
            type="date"
            value={toDate}
            min={fromDate}
            disabled={!fromDate}
            max={getCurrentDate()}
            onChange={(e) => setToDate(e.target.value)}
          />
        </div>
        <div className="flex w-full items-end">
          <Button
            rounded
            className="w-full  bg-mustard text-white"
            disabled={isLoading || (!fromDate && !toDate)}
            onClick={getData}
          >
            SUBMIT
            {isLoading && (
              <LoadingIcon
                icon="puff"
                color="white"
                className="w-5 h-5 ml-2 stroke-2.5 text-white"
              />
            )}
          </Button>
        </div>
      </div>

      <div className="flex justify-center w-full my-4 border-t border-slate-200 dark:border-darkmode-400"></div>

      {reportData?.length > 0 ? (
        <div className="overflow-x-auto">
          <Table className="table table-text-small mb-0 border">
            <Table.Thead className="thead-primary table-sorting bg-mustard">
              <Table.Tr className="text-center text-white">
                <Table.Th className="whitespace-nowrap border">SR.NO.</Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  FIRST NAME
                </Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  EMAIL ID
                </Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  CONTACT NO
                </Table.Th>
                <Table.Th className="whitespace-nowrap border">CITY</Table.Th>
                <Table.Th className="whitespace-nowrap border">STATE</Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  PINCODE
                </Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  BOOKINGS(NO)
                </Table.Th>
                <Table.Th className="whitespace-nowrap border">
                  BOOKINGS (₹)
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {reportData?.map((data, index) => (
                <Table.Tr key={index} className={`text-left intro-x `}>
                  <Table.Td className="border text-right">
                    {(page - 1) * 20 + (index + 1)}.
                  </Table.Td>
                  <Table.Td className="border">{data?.shipper_name}</Table.Td>
                  <Table.Td className="border">{data?.email_id}</Table.Td>
                  <Table.Td className="border text-right">
                    {data?.mobile_no}
                  </Table.Td>
                  <Table.Td className="border">{data?.city_name}</Table.Td>
                  <Table.Td className="border">{data?.state}</Table.Td>
                  <Table.Td className="border text-right">
                    {data?.pincode}
                  </Table.Td>
                  <Table.Td className="border text-right">
                    {data?.booked_count}
                  </Table.Td>
                  <Table.Td className="border text-right">
                    {indianFormat(data?.booked_value)}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </div>
      ) : isLoading ? (
        <LoadingIcon icon="tail-spin" className="block m-auto w-[4%] " />
      ) : (
        <p className="text-gray-400 text-center">No Data Found!</p>
      )}

      {/* BEGIN: Pagination */}
      {reportData?.length > 0 && (
        <CommonPagination
          totalpages={totalpages}
          onPageChange={handlePagechange}
          page={page}
        />
      )}
      {/* END: Pagination */}
    </div>
  );
};

export default New;

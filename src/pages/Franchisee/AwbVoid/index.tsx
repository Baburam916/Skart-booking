import React, { useEffect, useRef, useState } from "react";
import { useAlert } from "../../../ContextProvider/AlertContext";
import { useLogin } from "../../../ContextProvider/LoginContext";
import {
  commongetrequest,
  commonpostrequest,
} from "../../../AllServices/services";
import Button from "../../../base-components/Button";

import { Search, RotateCcw } from "lucide-react";

import { FormInput, FormLabel } from "../../../base-components/Form";
import AwbTable from "./awbTable";
import CommonPagination from "../Pagination";
import { convertJSONtoCSV, formatDate, useDebounce } from "../../../utils";
import LoadingButtonCommon from "../../../components/LoadingButton";
import CommonModal from "../../../components/Modal";
import { useSearchParams } from "react-router-dom";
import Nodatafound from "../../../components/Nodata/Nodatafound";
import IsLoading from "../../../components/isLoading/isLoading";
import { User } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";
import { ClipboardCheck } from "lucide-react";

const _today = new Date();
const _oneMonthAgo = new Date();
_oneMonthAgo.setMonth(_oneMonthAgo.getMonth() - 1);
const _fmt = (d: Date) => d.toISOString().split("T")[0];

const initialdata = {
  from_date: _fmt(_oneMonthAgo),
  to_date: _fmt(_today),
};

const AwbMain: React.FC<any> = () => {
  const { userdata } = useLogin();
  const pdata = userdata?.role_permission?.find(
    (item: any) => item?.p_id == 508,
  );
  const [allcharges, setAllcharges] = useState<any[]>([]);
  const [editId, setEditId] = useState(0);
  const [initialdatatoget, setInitialdatatoget] = useState<any>(initialdata);
  const [alldownloaddata, setAlldownloaddata] = useState<any>([]);
  const isCashbooking = true;
  const [downloadisLoading, setDownloadisLoading] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [bulkVoidFile, setBulkVoidFile] = useState<File | null>(null);
  const bulkVoidFileRef = useRef<File | null>(null);
  const [bulkVoidLoading, setBulkVoidLoading] = useState<boolean>(false);
  const [failedAwbData, setFailedAwbData] = useState<any[]>([]);
  const [page, setPage] = useState<any>(0);
  const [hit, setHit] = useState<any>(3);
  const [totalPages, setTotalPages] = useState(1);

  const [awbdata, setAwbdata] = useState<any[]>([]);
  const [awbSearch, setAwbSearch] = useState("");
  const debouncedAwbSearch = useDebounce(awbSearch, 500);

  const [postisLoading, setPostisLoading] = useState<boolean>(false);
  const { showAlert } = useAlert();
  const onPageChange = (page: number) => {
    setPage(page - 1);
    setHit(1);
  };
  const handlerefresh = () => {
    fetchData();
  };
  const handleReset = (fun1: any) => {
    fun1();
  };
  const handleResetFilters = () => {
    setInitialdatatoget(initialdata);
    setAwbSearch("");
    setAwbdata([]);
    setHit(3);
    setPage(0);
    setEditId(0);
  };
  useEffect(() => {
    fetchData();
    handleSubmit(1);
  }, []);

  const fetchData = async () => {
    try {
      const response2: any = await commongetrequest("admin/charges");
      if (response2?.status == 200) {
        setAllcharges(response2?.data?.data || []);
      } else if (response2?.message == "Network Error") {
        showAlert(response2.message, "error");
      } else if (response2?.response?.data?.status == 500) {
        showAlert("Internal Error is Going on..", "error");
      } else if (response2?.response?.data?.status == 400) {
        showAlert("Bad Request", "error");
      } else if (response2?.response?.data?.status == 401) {
        showAlert("Unauthorized", "error");
      } else if (response2?.response?.data?.status == 404) {
        showAlert("Not Found", "error");
      } else if (response2?.response?.data?.status == 502) {
        showAlert("Bad GateWay", "error");
      } else if (response2?.response?.data?.status == 406) {
        showAlert("Not Acceptable", "error");
      }
    } catch (err: any) {
      showAlert(err.message);
    }
  };
  useEffect(() => {
    const { from_date, to_date } = initialdatatoget;
    if (from_date && to_date) {
      handleSubmit(hit);
    }
  }, [page]);

  useEffect(() => {
    if (debouncedAwbSearch === undefined) return;
    const { from_date, to_date } = initialdatatoget;
    if (from_date && to_date) {
      setPage(0);
      setHit(1);
      handleSubmit(1);
    }
  }, [debouncedAwbSearch]);

  const handleSubmit = async (value: any) => {
    const { from_date, to_date } = initialdatatoget;
    const params: any = {};
    if (from_date && to_date) {
      params.from_date = from_date;
      params.to_date = to_date;
      if (debouncedAwbSearch) {
        params.airwaybill_no = debouncedAwbSearch;
      }
      if (value == 1) {
        try {
          setPostisLoading(true);
          const response: any = await commonpostrequest(
            `track_shipment/booking/booking-list`,
            {
              ...params,
              cash_booking_status: [2, 3],
              limit: 20,
              offset: page,
            },
          );

          if (response?.status == 200) {
            // console.log(response, "response is coming");
            setAwbdata(response?.data?.data || []);
            setTotalPages(Math.ceil(Number(response?.data?.count) / 20));
          } else if (response?.status == 204) {
            showAlert("No data found!..", "warning");
            setAwbdata([]);
          } else if (response?.message == "Network Error") {
            showAlert(response.message, "error");
          } else if (response?.response.status == 500) {
            showAlert("Internal Error is Going on ..", "error");
          } else {
            showAlert("Something going!..", "error");
          }
        } catch (err: any) {
          showAlert(err.message);
        } finally {
          setPostisLoading(false);
        }
      }
    } else {
      if (!from_date) {
        showAlert("Please provide from date", "warning");
      } else if (!to_date) {
        showAlert("Please provide to date", "warning");
      }
    }
  };

  const handleBulkVoid = async () => {
    const file = bulkVoidFileRef.current;
    if (!file) {
      showAlert("Please select a CSV file", "warning");
      return;
    }
    const formData = new FormData();
    formData.append("csv_file", file);
    try {
      setBulkVoidLoading(true);
      const response: any = await commonpostrequest(
        "booking/airwaybilno-bulk-void",
        formData,
      );
      const failed = response?.data?.failed || [];
      if (failed.length > 0) {
        setFailedAwbData(failed);
        convertJSONtoCSV(failed, "failed_awb_data");
        showAlert(
          `${failed.length} AWB(s) failed. Error report downloaded.`,
          "warning",
        );
        setOpen(false);
        setBulkVoidFile(null);
        bulkVoidFileRef.current = null;
      } else if (response?.status == 200) {
        showAlert("Bulk void processed successfully", "success");
        setOpen(false);
        setBulkVoidFile(null);
        bulkVoidFileRef.current = null;
        setFailedAwbData([]);
        handleSubmit(1);
      } else if (response?.status == 204) {
        showAlert("No matching AWBs found", "warning");
      } else {
        const errorMsg =
          response?.data?.error ||
          response?.response?.data?.error ||
          "Something went wrong";
        showAlert(errorMsg, "error");
      }
    } catch (err: any) {
      showAlert(err.message, "error");
    } finally {
      setBulkVoidLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    convertJSONtoCSV([{ awb_no: "", void_by: "", reason: "" }], "csv_file");
  };

  const downloadErrorawbdata = () => {
    if (failedAwbData.length === 0) return;
    convertJSONtoCSV(failedAwbData, "failed_awb_data");
  };

  const handledownload = async (value: any) => {
    const { from_date, to_date } = initialdatatoget;
    const params: any = {};
    if (from_date && to_date) {
      params.from_date = from_date;
      params.to_date = to_date;
      if (debouncedAwbSearch) {
        params.airwaybill_no = debouncedAwbSearch;
      }
      if (value == 1) {
        try {
          setDownloadisLoading(true);
          const response: any = await commonpostrequest(
            "track_shipment/booking/booking-list",
            {
              ...params,
              cash_booking_status: [2, 3],
            },
          );

          if (response?.status == 200) {
            const data = response?.data?.data || [];
            const newdata = data?.map((item: any) => {
              return {
                airwaybillno: item?.airwaybilno || "",
                bookingdate: formatDate(item?.booking_date) || "",
                voided_by: !isCashbooking
                  ? item?.void_data?.length >= 11
                    ? item?.void_data[0]?.void_by
                    : ""
                  : item?.void_by,
                reason: !isCashbooking
                  ? item?.void_data?.length >= 1
                    ? item?.void_data[0]?.reason
                    : ""
                  : item?.cash_booking_status == 2
                    ? item?.cancel_req_remark
                    : item?.cancel_remark,
                voided_date: !isCashbooking
                  ? item?.void_data?.length >= 1
                    ? formatDate(item?.void_data[0]?.voided_date)
                    : ""
                  : formatDate(item?.voided_date) || "",
              };
            });
            convertJSONtoCSV(newdata || [], "awb_data");
          } else if (response?.status == 204) {
            showAlert("No data found!..", "warning");
          } else if (response?.message == "Network Error") {
            showAlert(response.message, "error");
          } else if (response?.response.status == 500) {
            showAlert("Internal Error is Going on ..", "error");
          } else {
            showAlert("Something going!..", "error");
          }
        } catch (err: any) {
          showAlert(err.message);
        } finally {
          setDownloadisLoading(false);
        }
      }
    } else {
      if (!from_date) {
        showAlert("Please provide from date", "warning");
      } else if (!to_date) {
        showAlert("Please provide to date", "warning");
      }
    }
  };

  const ModalTitle = (
    <h2 className="mr-auto text-base font-medium">Bulk Void AWB</h2>
  );
  const Modaldescription = (
    <div className="col-span-6">
      <p className="text-sm text-gray-500 mb-3">
        Upload a CSV file with <strong>airwaybill no, void by</strong> and{" "}
        <strong>reason</strong> columns.
      </p>
      <input
        type="file"
        accept=".csv"
        className="block w-full text-sm text-gray-700 border border-gray-300 rounded p-2"
        onChange={(e) => {
          const file = e.target.files?.[0] || null;
          if (file && !file.name.endsWith(".csv")) {
            showAlert("Please upload a CSV file only", "warning");
            e.target.value = "";
            return;
          }
          setBulkVoidFile(file);
          bulkVoidFileRef.current = file;
        }}
      />
    </div>
  );

  const Modalfooter = (
    <div className="flex justify-end items-center w-full gap-3">
      <div className="flex gap-3">
        <Button
          variant="secondary"
          className="p-2"
          onClick={() => {
            setOpen(false);
            setBulkVoidFile(null);
            bulkVoidFileRef.current = null;
            setFailedAwbData([]);
          }}
        >
          Cancel
        </Button>
        <Button
          variant="mustard"
          className="p-2 text-white"
          onClick={handleBulkVoid}
        >
          {bulkVoidLoading ? (
            <LoadingButtonCommon text="Processing" />
          ) : (
            "Submit"
          )}
        </Button>
      </div>
    </div>
  );
  // console.log(awbdata,"awbdata")
  // if{(postisLoading){
  //   return <IsLoading/>
  // }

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
                    <ClipboardCheck className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    AWB VOID
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2 lg:p-3 bg-[#fff9ed] " data-aos="fade-up">
            <div className=" grid items-end gap-2 grid-cols-12">
              <div className=" col-span-6 lg:col-span-3">
                <div>
                  <FormLabel className="mb-0">
                    FROM DATE<span className="text-red-500">*</span>
                  </FormLabel>

                  <FormInput
                    type="date"
                    value={initialdatatoget.from_date}
                    max={initialdatatoget?.to_date}
                    onChange={(e) => {
                      setInitialdatatoget((pre: any) => ({
                        ...pre,
                        from_date: e.target.value,
                      }));
                      setHit(3);
                      setAwbdata([]);
                      setPage(0);
                    }}
                  />
                </div>
              </div>
              <div className=" col-span-6 lg:col-span-3">
                <div>
                  <FormLabel className="mb-0">
                    TO DATE<span className="text-red-500">*</span>
                  </FormLabel>

                  <FormInput
                    type="date"
                    min={initialdatatoget.from_date}
                    value={initialdatatoget.to_date}
                    onChange={(e) => {
                      setInitialdatatoget((pre: any) => ({
                        ...pre,
                        to_date: e.target.value,
                      }));
                      setHit(3);
                      setAwbdata([]);
                      setPage(0);
                    }}
                  />
                </div>
              </div>
              {/* <FormCheck className="mt-5">
                <FormCheck.Input
                  id="horizontal-form-3"
                  type="checkbox"
                  value=""
                  checked={isCashbooking}
                  onChange={(e: any) => {
                    setIsCashBooking(e.target.checked);
                    setAwbdata([]);
                    funtoempty();
                    // if(!e.target.checked){
                    //   funtoempty();
                    // }
                  }}
                />
                <FormCheck.Label htmlFor="horizontal-form-3">
                  Cash Booking
                </FormCheck.Label>
              </FormCheck> */}
              <div className=" col-span-12 lg:col-span-3">
                <FormLabel className="mb-0">AWB NO.</FormLabel>
                <FormInput
                  type="text"
                  placeholder="Search by AWB No."
                  value={awbSearch}
                  onChange={(e: any) => {
                    setAwbSearch(e.target.value);
                    setPage(0);
                    setHit(1);
                  }}
                />
              </div>
              <div className=" col-span-12 lg:col-span-3">
                <div className="flex gap-2">
                  {" "}
                  <div>
                    {" "}
                    {postisLoading ? (
                      <Button variant="mustard" className="   p-2 w-full">
                        <Search className="mr-1 w-[14px] h-[14px]" />
                        SEARCHING...
                      </Button>
                    ) : (
                      <Button
                        variant="mustard"
                        onClick={() => handleSubmit(1)}
                        className="  p-2 w-full"
                      >
                        <Search className="mr-1 w-[14px] h-[14px]" />
                        SEARCH
                      </Button>
                    )}
                  </div>
                  <div className=" ">
                    <Button
                      onClick={handleResetFilters}
                      className=" p-2 w-full bg-red-500 hover:bg-red-600 border-red-500 text-white"
                    >
                      <RotateCcw className="mr-1 w-[14px] h-[14px]" />
                      RESET
                    </Button>
                  </div>
                </div>
              </div>
            </div>{" "}
          </div>

          <div className="p-2  lg:p-6">
            <div className="m-auto  rounded p-4 mt-2" data-aos="fade-up">
              <div className="">
                {/* <div className="flex gap-2 items-center">
          <Button
            className="p-2 text-white whitespace-nowrap"
            variant="danger"
            onClick={() => {
              setOpen(true);
            }}
          >
            Bulk Void
          </Button>
          <Button
            className="p-2 text-white whitespace-nowrap"
            variant="primary"
            onClick={handleDownloadTemplate}
          >
            Download Template
          </Button>
          {awbdata?.length >= 1 && (
            <Button
              className="p-2 text-white"
              variant="success"
              onClick={() => handledownload(1)}
            >
              {downloadisLoading ? (
                <LoadingButtonCommon text="Downloading" />
              ) : (
                "Download"
              )}
            </Button>
          )}
        </div> */}
              </div>
              <div className="w-full">
                {postisLoading ? (
                  <IsLoading />
                ) : awbdata?.length >= 1 ? (
                  <AwbTable
                    arr={awbdata}
                    handleRefresh={handleSubmit}
                    pdata={pdata}
                    page={page}
                    isCashbooking={isCashbooking}
                    editId={editId}
                    setEditId={setEditId}
                    handleReset={handleReset}
                  />
                ) : (
                  awbdata?.length == 0 && <Nodatafound />
                )}
              </div>
              {awbdata?.length >= 1 && totalPages > 1 && !postisLoading ? (
                <CommonPagination
                  onPageChange={onPageChange}
                  page={Number(page + 1)}
                  totalpages={Number(totalPages)}
                />
              ) : (
                ""
              )}

              {open && (
                <CommonModal
                  open={open}
                  setOpen={setOpen}
                  title={ModalTitle}
                  description={Modaldescription}
                  footer={Modalfooter}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AwbMain;

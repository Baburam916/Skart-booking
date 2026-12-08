import React, { useState, useEffect } from "react";
import Table from "../../../base-components/Table";
import {
  getBookingListApi,
  getCountryApi,
  getShipmentTypesApi,
  getCurrencyApi,
  productTypesApi,
  getAWBDataApi,
} from "../../../AllServices/config.service";
import ShipperConsigneeDetailsModal from "../Modals/ShipperConsigneeDetailsModal";
import {
  convertUTCtoIST,
  downloadAttachment,
  formatDate,
  get90DaysBeforeDate,
  getCurrentDate,
  getDeviceType,
  indianFormat,
  useDebounce,
} from "../../../utils";
import { useAlert } from "../../../ContextProvider/AlertContext";
import CommonPagination from "../Pagination";
import { Link, useNavigate } from "react-router-dom";
import Lucide from "../../../base-components/Lucide";
import {
  FormInput,
  FormLabel,
  FormSelect,
} from "../../../base-components/Form";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import Button from "../../../base-components/Button";
import IsLoading from "../../../components/isLoading/isLoading";
import { ExportToXLSX } from "../../../components/ExportToXLSX/ExportToXLSX";
import { Download, User } from "lucide-react";

import AOS from "aos";
import "aos/dist/aos.css";
import { LayoutList } from "lucide-react";

const Index: React.FC = () => {
  const deviceType = getDeviceType();
  const [isLoading, setIsLoading] = useState(false);
  const [bookingData, setBookingData] = useState<any[]>([]);
  const [countryData, setCountryData] = useState<any[]>([]);
  const [fromDate, setFromDate] = useState(get90DaysBeforeDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const { franchiseeId, franchiseeName, currencyId, isOverseas } =
    useFranchisee();
  const [page, setPage] = useState<number>(1);
  const [totalpages, setTotalPages] = useState<number>(1);
  const [productTypes, setProductTypes] = useState<any[]>([]);
  const { showAlert } = useAlert();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [status, setStatus] = useState("");
  const [shipmentTypes, setShipmentTypes] = useState<any[]>([]);
  const [isImport, setIsImport] = useState("");
  const [currencyData, setCurrencyData] = useState<any[]>([]);
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryData, setSummaryData] = useState<any>(null);

  const handlePagechange = (e: number) => {
    setPage(e);
  };

  const getData = async () => {
    setIsLoading(true);
    setBookingData([]);
    try {
      const response: any = await getBookingListApi(
        franchiseeId,
        fromDate,
        toDate,
        page - 1,
        20,
        status,
        isImport ? isImport : null,
        debouncedSearch.trim(),
      );
      setBookingData(response?.data?.data);
      setTotalPages(Math.ceil(Number(response?.data?.count) / 20) || 1);
      // setIsLoading(false);
    } catch (error) {
      // console.log(error);
      setBookingData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getProductData = async () => {
    try {
      const response: any = await productTypesApi();
      if (response?.status == 200) {
        setProductTypes(response?.data?.data);
      } else if (response?.message == "Network Error") {
        showAlert(response?.message, "error");
      } else if (response?.response?.status == 500) {
        showAlert("Internal Server Error", "error");
      } else if (response?.response?.status == 400) {
        showAlert(response?.response?.message, "error");
      } else if (response?.response?.status == 401) {
        showAlert("Unauthorized", "error");
      } else if (response?.response?.status == 404) {
        showAlert("Not Found", "error");
      } else if (response?.response?.status == 502) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert("Something went wrong", "error");
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    }
  };

  const getCountryData = async () => {
    try {
      const response: any = await getCountryApi();
      // console.log(response, "response");
      if (response?.status == 200) {
        setCountryData(response?.data?.data);
      } else if (response?.message == "Network Error") {
        showAlert(response?.message, "error");
      } else if (response?.response?.status == 500) {
        showAlert("Internal Server Error", "error");
      } else if (response?.response?.status == 400) {
        showAlert(response?.response?.message, "error");
      } else if (response?.response?.status == 401) {
        showAlert("Unauthorized", "error");
      } else if (response?.response?.status == 404) {
        showAlert("Not Found", "error");
      } else if (response?.response?.status == 502) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert("Something went wrong", "error");
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    }
  };

  const handleNavigate = async (data) => {
    const countryDetails =
      countryData.find(
        (item) => item?.country_id == data?.delivery_country_id,
      ) || "-";

    const vendorName =
      productTypes.find((item) => item?.product_id == data?.courier_id)
        ?.product_name || "-";

    const booking = {
      startPoint: "listing",
      pickup_id: data?.pickup_id,
      origin_pincode: data?.pincode,
      destination_pincode: data?.international_zipcode,
      destination_country_code: countryDetails?.country_code,
      destination_country: countryDetails?.country_name,
      shipment_type: data?.booking_shipment_type_id,
      airwaybilno: data?.airwaybilno,
      vendor_name: vendorName,
    };
    navigate("/franchisee/list_booking/booking_charges", {
      state: { booking },
    });
  };

  const handleTrack = async (awb: string) => {
    const url = `/franchisee/tracking?awb=${awb}`;
    window.open(url, "_blank");
  };

  const handleViewSummary = async (data: any) => {
    setSummaryModalOpen(true);
    setSummaryLoading(true);
    setSummaryData(null);
    try {
      const response: any = await getAWBDataApi(franchiseeId, data?.pickup_id);
      if (response?.status == 200) {
        setSummaryData(response?.data?.Data);
      } else if (response?.message == "Network Error") {
        showAlert(response?.message, "error");
      } else {
        showAlert(
          response?.response?.data?.message || "Something went wrong",
          "error",
        );
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    } finally {
      setSummaryLoading(false);
    }
  };

  const amountHeader = `AMOUNT ${
    isOverseas && currencyId
      ? `(${
          (
            currencyData?.find((item) => item?.id == currencyId) ??
            currencyData?.find((item) => item?.id == 24)
          )?.symbol || " "
        })`
      : "(₹)"
  }`;

  const formatBookingData = (
    data: any[] = [],
    startIndex: number = (page - 1) * 20,
  ) => {
    if (!data.length) return [{ "No Data Found": "" }];

    return data.map((item, index) => {
      const module =
        item?.import_booking == 2
          ? "IMPORT"
          : item?.is_domestic == 2
            ? "DOMESTIC"
            : "EXPORT";

      return {
        "SR.NO.": startIndex + (index + 1),
        "BOOKING DATE": formatDate(item?.booking_date) || "-",
        "VENDOR NAME":
          productTypes.find((p: any) => p.product_id === item?.courier_id)
            ?.product_name || "-",
        MODULE: module,
        "AWB NO.": item?.airwaybilno || "-",
        "SKART AWB NO.": item?.sky_awb || "-",
        ORIGIN: item?.shipper_city || "-",
        DESTINATION: item?.consignee_city || "-",
        "SHIPMENT TYPE":
          shipmentTypes?.find(
            (s: any) =>
              s?.booking_shipment_type_id == item?.booking_shipment_type_id,
          )?.shipment_type || "-",
        [amountHeader]: indianFormat(item?.total_amount),
        "LAST TRACKING STATUS AND TIME":
          item?.last_scan_external_status && item?.last_scan_external_date
            ? `${item.last_scan_external_status} ${convertUTCtoIST(
                item.last_scan_external_date,
              )}`
            : "N.A.",
        "STATUS (OPEN / CLOSED)": item?.is_open ? "OPEN" : "CLOSE",
      };
    });
  };

  const handleDownload = async () => {
    if (downloadLoading) return;

    setDownloadLoading(true);

    try {
      // Fetch ALL booking records for current filters
      const response: any = await getBookingListApi(
        franchiseeId,
        fromDate,
        toDate,
        null, // Pass null for page to get all records
        null, // Pass null for page size to get all records
        status,
        isImport ? isImport : null,
        debouncedSearch.trim(),
        // if your API supports page size, pass it here
      );

      const allBookingData = response?.data?.data || [];

      if (!allBookingData.length) {
        showAlert("No data found to download.", "warning");
        return;
      }

      const exportData = allBookingData.map((item, index) => {
        const module =
          item?.import_booking == 2
            ? "IMPORT"
            : item?.is_domestic == 2
              ? "DOMESTIC"
              : "EXPORT";

        const vendorName =
          productTypes.find((p: any) => p?.product_id === item?.courier_id)
            ?.product_name || "-";

        const shipmentType =
          shipmentTypes.find(
            (s: any) =>
              s?.booking_shipment_type_id == item?.booking_shipment_type_id,
          )?.shipment_type || "-";

        const trackingStatus =
          item?.last_scan_external_status && item?.last_scan_external_date
            ? `${item.last_scan_external_status} ${item.last_scan_external_date}`
            : "N.A.";

        return {
          "SR.NO.": index + 1,
          "BOOKING DATE": item?.booking_date || "-",
          "VENDOR NAME": vendorName,
          MODULE: module,
          "AWB NO.": item?.airwaybilno || "-",
          "SKART AWB NO.": item?.sky_awb || "-",
          ORIGIN: item?.shipper_city || "-",
          DESTINATION: item?.consignee_city || "-",
          "SHIPMENT TYPE": shipmentType,
          [amountHeader]: item?.total_amount ?? "-",
          "LAST TRACKING STATUS AND TIME": trackingStatus,
          "STATUS (OPEN / CLOSED)": item?.is_open ? "OPEN" : "CLOSE",
        };
      });

      ExportToXLSX({
        tableData: exportData,
        leftAlignColumns: [
          "VENDOR NAME",
          "AWB NO.",
          "SKART AWB NO.",
          "ORIGIN",
          "DESTINATION",
          "SHIPMENT TYPE",
          "LAST TRACKING STATUS AND TIME",
        ],
        centerAlignColumns: [
          "SR.NO.",
          "BOOKING DATE",
          "MODULE",
          "STATUS (OPEN / CLOSED)",
        ],
        rightAlignColumns: [amountHeader],
        fileName: "booking_list",
      });

      showAlert(
        `${allBookingData.length} records downloaded successfully.`,
        "success",
      );
    } catch (error: any) {
      console.error("BookingList download failed:", error);

      showAlert(error?.message || "Failed to download booking list.", "error");
    } finally {
      setDownloadLoading(false);
    }
  };
  useEffect(() => {
    getShipmentTypesApi()?.then((res: any) =>
      setShipmentTypes(res?.data?.data),
    );
  }, []);
  useEffect(() => {
    getProductData();
    getCountryData();
  }, []);

  useEffect(() => {
    getData();
  }, [fromDate, toDate, page, status, isImport, debouncedSearch]);

  useEffect(() => {
    getProductData();
    getCountryData();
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
                    <LayoutList className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Booking List
                  </h4>
                </div>
              </div>

              <div className="flex items-center">
                <div className="flex items-center gap-3" data-aos="fade-up">
                  <Button
                    className="rounded-lg bg-red-500 hover:bg-red-600  h-[34px] text-white px-4 border-none"
                    onClick={() => {
                      setSearch("");
                      setStatus("");
                      setIsImport("");
                      setPage(1);
                    }}
                  >
                    RESET
                  </Button>
                  <button
                    type="button"
                    disabled={!bookingData?.length || downloadLoading}
                    onClick={handleDownload}
                    className="btnAnimation overflow-hidden duration-200 h-[34px] border-none inline-flex items-center justify-center cursor-pointer bg-success text-white text-xs py-2.5 px-4 rounded-lg hover:bg-yellow-250 transition uppercase disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {downloadLoading ? (
                      <LoadingIcon
                        icon="puff"
                        color="white"
                        className="mr-1 w-[14px] h-[14px]"
                      />
                    ) : (
                      <Download className="mr-1 w-[14px] h-[14px]" />
                    )}
                    {downloadLoading ? "Downloading..." : "Download"}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="p-2 lg:p-3 bg-[#fff9ed] " data-aos="fade-up">
            <div className="grid  sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4  xl:grid-cols-4  items-end gap-6 w-full">
              <div className="w-full">
                <FormLabel htmlFor="modal-form-5" className="mb-0">
                  FROM DATE <span className="text-red-500">*</span>
                </FormLabel>
                <FormInput
                  id="modal-form-5"
                  type="date"
                  value={fromDate}
                  max={toDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>
              <div className="w-full">
                <FormLabel htmlFor="modal-form-5" className="mb-0">
                  TO DATE <span className="text-red-500">*</span>
                </FormLabel>
                <FormInput
                  id="modal-form-5"
                  type="date"
                  value={toDate}
                  min={fromDate}
                  max={getCurrentDate()}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
              <div className="flex justify-between gap-2">
                <div className="w-full">
                  <FormLabel htmlFor="modal-form-5" className="mb-0">
                    STATUS
                  </FormLabel>
                  <FormSelect
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value=""> - Select - </option>
                    <option value="0">Close</option>
                    <option value="1">Open</option>
                  </FormSelect>
                </div>
                <div className="w-full">
                  <FormLabel htmlFor="modal-form-5" className="mb-0">
                    MODULE
                  </FormLabel>
                  <FormSelect
                    value={isImport}
                    onChange={(e) => setIsImport(e.target.value)}
                  >
                    <option value=""> ALL </option>
                    <option value="0">EXPORT</option>
                    <option value="1">IMPORT</option>
                    <option value="2">DOMESTIC</option>
                  </FormSelect>
                </div>
              </div>

              <div className="flex w-full items-end">
                <FormInput
                  type="text"
                  placeholder="Enter AWB No."
                  value={search}
                  className="w-full"
                  onChange={(e) => {
                    setSearch(e.target.value.replace(/\s/g, ""));
                    setPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="w-full  relative" data-aos="fade-up">
              {isLoading ? (
                <IsLoading />
              ) : bookingData?.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table className="table table-text-small mb-0 border">
                    <Table.Thead
                      variant="dark"
                      className="thead-primary table-sorting bg-mustard"
                    >
                      <Table.Tr className="text-center ">
                        <Table.Th className="whitespace-wrap border">
                          SR.NO.
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border min-w-40">
                          BOOKING DATE
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border min-w-40">
                          VENDOR NAME
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border min-w-40">
                          MODULE
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          AWB NO.
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          SKART AWB NO.
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border min-w-32">
                          ORIGIN
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          DESTINATION
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          SHIPMENT TYPE
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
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
                        <Table.Th className="whitespace-wrap border min-w-40">
                          LAST TRACKING STATUS AND TIME
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          STATUS (OPEN / CLOSED)
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          AWB LABEL
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          ACTION
                        </Table.Th>
                        <Table.Th className="whitespace-wrap border">
                          SHIPPER/CONSIGNEE
                        </Table.Th>

                        <Table.Th className="whitespace-wrap border">
                          Contact sKart Customer Service
                        </Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {bookingData?.map((data, index) => (
                        <Table.Tr
                          key={index}
                          className={`text-center intro-x ${
                            index % 2 === 1
                              ? "bg-yellow-50 dark:bg-[#3F3F3F]"
                              : ""
                          } hover:bg-yellow-100 hover:dark:bg-[#5A5A5A]`}
                        >
                          <Table.Td className=" whitespace-wrap border">
                            {(page - 1) * 20 + (index + 1)}.
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border capitalize">
                            {formatDate(data?.booking_date) || "-"}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border capitalize">
                            {productTypes.find(
                              (item) => item.product_id === data?.courier_id,
                            )?.product_name || "-"}
                          </Table.Td>
                          <Table.Td
                            className={`whitespace-wrap border capitalize font-bold ${
                              data?.import_booking == 2
                                ? "text-blue-500"
                                : data?.is_domestic == 2
                                  ? "text-orange-400"
                                  : "text-green-500"
                            }`}
                          >
                            {data?.import_booking == 2
                              ? "IMPORT"
                              : data?.is_domestic == 2
                                ? "DOMESTIC"
                                : "EXPORT"}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            <p
                              className="text-mustard font-bold cursor-pointer underline underline-offset-4 hover:no-underline"
                              onClick={() => {
                                handleTrack(data?.airwaybilno);
                              }}
                            >
                              {data?.airwaybilno || "-"}
                            </p>
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {data?.sky_awb || "-"}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {data?.shipper_city || "-"}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {" "}
                            {data?.consignee_city || "-"}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {" "}
                            {shipmentTypes?.find(
                              (item: any) =>
                                item?.booking_shipment_type_id ==
                                data?.booking_shipment_type_id,
                            )?.shipment_type || ""}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {indianFormat(data?.total_amount)}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {data?.last_scan_external_status &&
                            data?.last_scan_external_date ? (
                              <>
                                {data.last_scan_external_status} <br />
                                {convertUTCtoIST(data.last_scan_external_date)}
                              </>
                            ) : (
                              "N.A."
                            )}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            {data?.is_open ? "OPEN" : "CLOSE" || "N.A."}
                          </Table.Td>
                          <Table.Td className=" whitespace-wrap border">
                            <div className="flex justify-center">
                              {" "}
                              <Lucide
                                icon="FileText"
                                className="stroke-2.5 text-mustard cursor-pointer"
                                onClick={() =>
                                  downloadAttachment(
                                    data?.dispatch_label,
                                    data?.airwaybilno,
                                  )
                                }
                              />
                            </div>
                          </Table.Td>
                          <Table.Td className=" whitespace-nowrap border">
                            <div className="flex justify-center">
                              <Lucide
                                icon="Eye"
                                className="stroke-2.5 text-mustard cursor-pointer"
                                onClick={() => handleNavigate(data)}
                              />
                            </div>
                          </Table.Td>

                          <Table.Td className=" whitespace-nowrap border">
                            <div className="flex justify-center">
                              <Lucide
                                icon="Users"
                                className="stroke-2.5 text-mustard cursor-pointer"
                                onClick={() => handleViewSummary(data)}
                              />
                            </div>
                          </Table.Td>

                          <Table.Td className=" whitespace-wrap border">
                            <div className="flex gap-2 items-end">
                              {deviceType !== "Desktop" && (
                                <Link to="tel:+919821300921">
                                  <Lucide
                                    icon="PhoneCall"
                                    className="stroke-2.5 text-mustard cursor-pointer mb-1"
                                  />
                                </Link>
                              )}
                              <Link
                                target="_blank"
                                to={`https://mail.google.com/mail/u/0/?fs=1&to=cs@skart-express.com&su=Query+for+AWB+${
                                  data?.airwaybilno
                                }&body=Hi+Team+sKart,%0A%0AI+want+to+raise+a+query+for+${
                                  data?.airwaybilno
                                }+for+Network+${
                                  productTypes.find(
                                    (item) =>
                                      item.product_id === data?.courier_id,
                                  )?.parent_vendor || "-"
                                }.%0A%0AThanks,%0A${franchiseeName}&tf=cm`}
                              >
                                <Lucide
                                  icon="Mail"
                                  className="stroke-2.5 text-mustard cursor-pointer mb-1"
                                />
                              </Link>

                              <Link
                                to={`https://wa.me/919821300921?text=${encodeURIComponent(
                                  `Hi Team sKart,\n\nI want to raise a query for ${
                                    data?.airwaybilno
                                  } for Network ${
                                    productTypes.find(
                                      (item) =>
                                        item.product_id === data?.courier_id,
                                    )?.parent_vendor || "-"
                                  }.\n\nThanks,\n${franchiseeName}`,
                                )}`}
                                target="_blank"
                              >
                                <svg
                                  fill="#EFB847"
                                  width="32px"
                                  height="32px"
                                  viewBox="-207.43 -207.43 1155.68 1155.68"
                                  xmlns="http://www.w3.org/2000/svg"
                                  stroke="#EFB847"
                                  stroke-width="4.444944"
                                  className="cursor-pointer"
                                >
                                  <g
                                    id="SVGRepo_bgCarrier"
                                    stroke-width="0"
                                  ></g>
                                  <g
                                    id="SVGRepo_tracerCarrier"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    stroke="#CCCCCC"
                                    stroke-width="16.298128"
                                  >
                                    <path
                                      fill-rule="evenodd"
                                      clip-rule="evenodd"
                                      d="M630.056 107.658C560.727 38.271 468.525.039 370.294 0 167.891 0 3.16 164.668 3.079 367.072c-.027 64.699 16.883 127.855 49.016 183.523L0 740.824l194.666-51.047c53.634 29.244 114.022 44.656 175.481 44.682h.151c202.382 0 367.128-164.689 367.21-367.094.039-98.088-38.121-190.32-107.452-259.707m-259.758 564.8h-.125c-54.766-.021-108.483-14.729-155.343-42.529l-11.146-6.613-115.516 30.293 30.834-112.592-7.258-11.543c-30.552-48.58-46.689-104.729-46.665-162.379C65.146 198.865 202.065 62 370.419 62c81.521.031 158.154 31.81 215.779 89.482s89.342 134.332 89.311 215.859c-.07 168.242-136.987 305.117-305.211 305.117m167.415-228.514c-9.176-4.591-54.286-26.782-62.697-29.843-8.41-3.061-14.526-4.591-20.644 4.592-6.116 9.182-23.7 29.843-29.054 35.964-5.351 6.122-10.703 6.888-19.879 2.296-9.175-4.591-38.739-14.276-73.786-45.526-27.275-24.32-45.691-54.36-51.043-63.542-5.352-9.183-.569-14.148 4.024-18.72 4.127-4.11 9.175-10.713 13.763-16.07 4.587-5.356 6.116-9.182 9.174-15.303 3.059-6.122 1.53-11.479-.764-16.07-2.294-4.591-20.643-49.739-28.29-68.104-7.447-17.886-15.012-15.466-20.644-15.746-5.346-.266-11.469-.323-17.585-.323-6.117 0-16.057 2.296-24.468 11.478-8.41 9.183-32.112 31.374-32.112 76.521s32.877 88.763 37.465 94.885c4.587 6.122 64.699 98.771 156.741 138.502 21.891 9.45 38.982 15.093 52.307 19.323 21.981 6.979 41.983 5.994 57.793 3.633 17.628-2.633 54.285-22.19 61.932-43.616 7.646-21.426 7.646-39.791 5.352-43.617-2.293-3.826-8.41-6.122-17.585-10.714"
                                    ></path>
                                  </g>
                                  <g id="SVGRepo_iconCarrier">
                                    <path
                                      fill-rule="evenodd"
                                      clip-rule="evenodd"
                                      d="M630.056 107.658C560.727 38.271 468.525.039 370.294 0 167.891 0 3.16 164.668 3.079 367.072c-.027 64.699 16.883 127.855 49.016 183.523L0 740.824l194.666-51.047c53.634 29.244 114.022 44.656 175.481 44.682h.151c202.382 0 367.128-164.689 367.21-367.094.039-98.088-38.121-190.32-107.452-259.707m-259.758 564.8h-.125c-54.766-.021-108.483-14.729-155.343-42.529l-11.146-6.613-115.516 30.293 30.834-112.592-7.258-11.543c-30.552-48.58-46.689-104.729-46.665-162.379C65.146 198.865 202.065 62 370.419 62c81.521.031 158.154 31.81 215.779 89.482s89.342 134.332 89.311 215.859c-.07 168.242-136.987 305.117-305.211 305.117m167.415-228.514c-9.176-4.591-54.286-26.782-62.697-29.843-8.41-3.061-14.526-4.591-20.644 4.592-6.116 9.182-23.7 29.843-29.054 35.964-5.351 6.122-10.703 6.888-19.879 2.296-9.175-4.591-38.739-14.276-73.786-45.526-27.275-24.32-45.691-54.36-51.043-63.542-5.352-9.183-.569-14.148 4.024-18.72 4.127-4.11 9.175-10.713 13.763-16.07 4.587-5.356 6.116-9.182 9.174-15.303 3.059-6.122 1.53-11.479-.764-16.07-2.294-4.591-20.643-49.739-28.29-68.104-7.447-17.886-15.012-15.466-20.644-15.746-5.346-.266-11.469-.323-17.585-.323-6.117 0-16.057 2.296-24.468 11.478-8.41 9.183-32.112 31.374-32.112 76.521s32.877 88.763 37.465 94.885c4.587 6.122 64.699 98.771 156.741 138.502 21.891 9.45 38.982 15.093 52.307 19.323 21.981 6.979 41.983 5.994 57.793 3.633 17.628-2.633 54.285-22.19 61.932-43.616 7.646-21.426 7.646-39.791 5.352-43.617-2.293-3.826-8.41-6.122-17.585-10.714"
                                    ></path>
                                  </g>
                                </svg>
                              </Link>
                            </div>
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                </div>
              ) : (
                <p className="text-gray-400 text-center">No Data Found!</p>
              )}

              {bookingData?.length > 0 && (
                <CommonPagination
                  totalpages={totalpages}
                  onPageChange={handlePagechange}
                  page={page}
                />
              )}

              {summaryModalOpen && (
                <ShipperConsigneeDetailsModal
                  open={summaryModalOpen}
                  onClose={() => setSummaryModalOpen(false)}
                  loading={summaryLoading}
                  data={summaryData}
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

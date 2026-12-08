import React, { useEffect, useRef, useState } from "react";
import Button from "../../../base-components/Button";
import Lucide from "../../../base-components/Lucide";
import {
  FormInput,
  FormLabel,
  FormSelect,
} from "../../../base-components/Form";
import { Menu, Tab } from "../../../base-components/Headless";
import {
  checkAvailableCreditLimit,
  checkCSV,
  downloadAWBs,
  getAWBLimit,
  getCurrencyApi,
  getShipmentTypesApi,
  productTypesApi,
  uploadCSV,
} from "../../../AllServices/config.service";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { useAlert } from "../../../ContextProvider/AlertContext";
import {
  beautify,
  convertJSONtoCSV,
  getTodayDate,
  indianFormat,
} from "../../../utils";
import BulkCSVModal from "../Modals/BulkCSVModal";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, FileText } from "lucide-react";

import wallet from "../../../assets/images/wallet.svg";
import box_booking from "../../../assets/images/box_booking.svg";
import filetext from "../../../assets/images/filetext.svg";

import booking_scooter from "../../../assets/images/booking_scooter.png";
import booking_plane from "../../../assets/images/booking_plane.png";
import AOS from "aos";
import "aos/dist/aos.css";

const Main = ({ setShowForm, getListingData }) => {
  const location = useLocation();
  const { franchiseeId, availableCreditLimit } = useFranchisee();
  const { showAlert } = useAlert();
  const [open, setOpen] = useState(false);
  const [bookingCount, setBookingCount] = useState("");
  const [downloadCourier, setDownloadCourier] = useState({});
  const [downloadSpinner, setDownloadSpinner] = useState(false);
  const [uploadSpinner, setUploadSpinner] = useState(false);
  const [shipmentTypesData, setShipmentTypesData] = useState([]);
  const [skartProductData, setSkartProductData] = useState([]);
  const [currencyData, setCurrencyData] = useState([]);
  const [currency, setCurrency] = useState<any>(24);
  const [shipmentType, setShipmentType] = useState("");
  const [shipmentMode, setShipmentMode] = useState({});
  const [errors, setErrors] = useState({});
  const [fileName, setFileName] = useState("No file chosen");
  const uploadedFile = useRef<HTMLInputElement | null>(null);
  const [uploadedFileData, setUploadedFileData] = useState(null);
  const [uploadedFileDataModal, setUploadedFileDataModal] = useState(null);
  const [validated, setValidated] = useState(false);
  const [validateSpinner, setValidateSpinner] = useState(false);
  const [totalLimit, setTotalLimit] = useState(0);
  const [remainingLimit, setRemainingLimit] = useState(0);
  const [bookingAmount, setBookingAmount] = useState(0);
  const [progress, setProgress] = useState(0);
  const [bookingType, setBookingType] = useState<any>(2);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const navigate = useNavigate();

  const helperUrl = {
    ...(bookingType == 2
      ? {
          Domestic_Booking:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/17689990821764575363Bulk%20Booking%20Domestic%20Helper%20File.xlsx",
        }
      : {
          Teleport:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764573976TELEPORT%20BULK%20BOOKING%20HELPER%20FILE.csv",
          Widect:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764574076WIDECT%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          Fedex:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575643FEDEX%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          United_worldwide:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575221UNITED%20WORLDWIDE%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          UPS_Express:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575312UPS%20EXPRESS%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          Skynet:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575427SKYNET%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          Skart_self:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575491sKart%20SELF%20International%20BULK%20BOOKING%20HELPER%20FILE.xlsx",
          Aramex_Express:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575542ARAMEX%20EXPRESS%20Bulk%20Booking%20Helper%20File.xlsx",
          Skart_usa:
            "https://skartnew-prod.s3.ap-southeast-1.amazonaws.com/booking/shipper_invoice/1764575600skart%20USA%20USPS%20Bulk%20booking%20Helper%20File.csv",
        }),
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedFileData(file);
      setUploadedFileDataModal(file);
      setFileName(file.name);
    } else {
      setFileName("No file chosen");
      uploadedFile.current.value = null;
      setUploadedFileData(null);
      setUploadedFileDataModal(null);
    }
  };

  const formatData = (
    data: any,
    booking_type: any = 2,
    courierData: any = null,
  ) => {
    if (!data || data.length == 0) return [{ "No Data Found": "" }];
    return data?.map((item: any, index: number) => ({
      ...(booking_type == 2
        ? {
            awb_no: item.airwaybill_no || "",
          }
        : {}),
      origin_pin_code: "",
      ...(booking_type == 1
        ? {
            destination_country_name: "",
            destination_city_name: "",
          }
        : {}),
      destination_pin_code: "",
      description: "",
      weight: "",
      length: "",
      width: "",
      height: "",
      invoice_value: "",
      ...(booking_type == 1
        ? {
            hsn_code: "",
          }
        : {}),
      consignee_name: "",
      ...(booking_type == 1
        ? {
            consignee_company_name: "",
          }
        : {}),
      consignee_address_1: "",
      consignee_address_2: "",
      consignee_phone_no: "",
      consignee_email: "",
      shipper_name: "",
      ...(booking_type == 1
        ? {
            shipper_company_name: "",
          }
        : {}),
      shipper_address_1: "",
      shipper_address_2: "",
      shipper_phone_no: "",
      shipper_email: "",
      customer_ref_no: "",
      e_way_bill: "",
      ...(booking_type == 1
        ? {
            consigner_tax_payment: "",
            consigner_gst_applicable: "",
            consigner_doc_type: "",
            consigner_gst_number: "",
            invoice_number: "",
          }
        : {}),
      ...(booking_type == 1 &&
      courierData?.parent_vendor?.toLowerCase()?.includes("aramex")
        ? {
            export_type: "",
            tax_paid: "",
            tax_amount: "",
            consignee_gst_number: "",
          }
        : {}),
      ...(booking_type == 1 &&
      courierData?.parent_vendor?.toLowerCase()?.includes("skynet")
        ? {
            consignee_gst_number: "",
            consignee_doc_type: "",
            delivery_instructions: "",
          }
        : {}),
      ...(booking_type == 1 &&
      (courierData?.parent_vendor?.toLowerCase()?.includes("widect") ||
        courierData?.product_name?.toLowerCase()?.includes("widect"))
        ? {
            incoterm: "",
            business_number: "",
            rgr_number: "",
            ioss_number: "",
            vat_number: "",
            eori_number: "",
            market_place_vat_number: "",
            sku: "",
            manufacturer_id: "",
            iorr_number: "",
            poa: "",
          }
        : {}),
      ...(booking_type == 2
        ? {
            pickup_required: "",
            pickup_location: "",
            pickup_name: "",
            pickup_address_1: "",
            pickup_address_2: "",
          }
        : {}),
    }));
  };

  const handleCSV = async () => {
    if (bookingType == 1 && Object.keys(downloadCourier).length == 0) {
      showAlert("Please select a courier service to download CSV", "warning");
      return;
    } else {
      convertJSONtoCSV(
        formatData([{}], 1, downloadCourier),
        `${
          downloadCourier?.parent_vendor
        }_Bulk_Booking_Format_${getTodayDate()}.csv`,
      );
    }
  };

  const handleDownloadCSV = async () => {
    if (Number(remainingLimit) == 0) {
      showAlert(`You have 0 awbs available to use`, "warning");
      return;
    }
    if (Number(bookingCount) < 10) {
      showAlert(`Booking Count should not be less than 10`, "warning");
      return;
    }
    if (Number(bookingCount) > Number(remainingLimit)) {
      showAlert(
        `Booking Count should not be greater than ${remainingLimit}`,
        "warning",
      );
      return;
    }
    setDownloadSpinner(true);
    try {
      const res = await downloadAWBs(franchiseeId, bookingCount);
      if (res?.status == 200) {
        if (res?.data?.data?.length > 0) {
          convertJSONtoCSV(
            formatData(res?.data?.data, 2, null),
            `Bulk_Booking_Format_${getTodayDate()}.csv`,
          );
          setBookingCount("");
        } else {
          showAlert("AWBs not available", "warning");
        }
        getLimit();
      } else if (res?.status == 400 || res?.response?.status == 400) {
        showAlert(res?.response?.data?.message, "warning");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      showAlert("Unable to Download CSV", "error");
    } finally {
      setDownloadSpinner(false);
    }
  };

  const handleReset = () => {
    setValidated(false);
    setShipmentType("");
    uploadedFile.current.value = null;
    setUploadedFileData(null);
    setUploadedFileDataModal(null);
    setShipmentMode({});
    setFileName("No file chosen");
    setBookingAmount(0);
    setCurrency(24);
  };

  const handleUploadCSV = async () => {
    if (!shipmentType) {
      showAlert("Please Select Shipment Type", "warning");
      setUploadSpinner(false);
      return;
    }
    if (!shipmentMode?.product_id) {
      showAlert("Please Select a Courier Service", "warning");
      setUploadSpinner(false);
      return;
    }
    if (!currency) {
      showAlert("Please Select a Currency", "warning");
      return;
    }
    if (!uploadedFileData) {
      showAlert("Please upload a csv file", "warning");
      setUploadSpinner(false);
      return;
    }

    const formData = new FormData();
    formData.append("is_surface", shipmentMode?.product_id);
    formData.append(
      "courier_code",
      shipmentMode?.product_name?.toLowerCase().includes("widect")
        ? "widect"
        : shipmentMode?.parent_vendor?.toLowerCase(),
    );
    formData.append("shipment_type", shipmentType);
    formData.append("booking_type", bookingType);
    formData.append("currency", currency);
    formData.append("document", uploadedFileData);

    try {
      const response = await uploadCSV(formData);
      if (response?.status == 200) {
        setProgress(100);
        handleReset();
        showAlert(
          "Booking data has been uploaded successfully. The final booking process will be completed shortly via the backend CRON job.\n(No further action is required. You will be notified once processing is complete.)",
        );
      } else if (response?.status == 400 || response?.status == 500) {
        showAlert(response?.response?.data?.error, "error");
      } else if (response?.status == 406) {
        if (!response?.response?.data?.errors[0]?.path.includes("[")) {
          showAlert(response?.response?.data?.errors[0]?.msg, "warning");
        } else if (response?.response?.data?.errors[0]?.path == "document") {
          showAlert(response?.response?.data?.errors[0]?.message, "error");
        } else if (
          response?.response?.data?.errors[0]?.msg == "Required!" ||
          response?.response?.data?.errors[0]?.msg == "Required"
        ) {
          const apiErrors = response?.response?.data?.errors;
          const errorMap = {};
          apiErrors?.forEach((err: any) => {
            const path = err.path;
            const match = path.match(/book_csv\[(\d+)\]\.(.+)/);
            if (match) {
              const rowIndex = parseInt(match[1], 10);
              const columnName = match[2];
              if (!errorMap[rowIndex]) errorMap[rowIndex] = {};
              errorMap[rowIndex][columnName] = err?.msg || "Required";
            } else if (err?.path == "courier_code") {
              showAlert(err?.msg, "error");
            }
          });
          setErrors(errorMap);
          setOpen(true);
          uploadedFile.current.value = null;
          setUploadedFileData(null);
          setFileName("No file chosen");
        } else if (
          response?.response?.data?.errors[0]?.msg == "Invalid value"
        ) {
          const error = response?.response?.data?.errors[0]?.path;
          const match = response?.response?.data?.errors[0]?.path.match(
            /(\w+)\[(\d+)\]\.(\w+)/,
          );
          if (match) {
            const row = match[2];
            const key = match[3];
            showAlert(
              `${key
                ?.replaceAll("_", " ")
                .toUpperCase()} value is invalid in row number ${
                Number(row) + 1
              }`,
              "warning",
            );
          } else {
            showAlert(response?.response?.data?.errors[0]?.msg, "error");
          }
        } else {
          showAlert(response?.response?.data?.errors[0]?.msg, "error");
        }
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error",
        );
      }
    } catch (error) {
      showAlert(error?.message, "error");
    } finally {
      setUploadSpinner(false);
    }
  };

  const checkAcl = async () => {
    setUploadSpinner(true);
    try {
      const response = await checkAvailableCreditLimit(
        franchiseeId,
        bookingAmount,
      );
      if (response?.data?.status == 200) {
        handleUploadCSV();
      } else if (response?.data?.status == 400) {
        showAlert(response?.data?.message.replaceAll("_", " "), "error");
        setUploadSpinner(false);
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error",
        );
        setUploadSpinner(false);
      }
    } catch (error) {
      showAlert("Something went wrong", "error");
      setUploadSpinner(false);
    }
  };

  const handleValidateCSV = async () => {
    if (!shipmentType) {
      showAlert("Please Select Shipment Type", "warning");
      return;
    }
    if (!shipmentMode?.product_id) {
      showAlert("Please Select a Courier Service", "warning");
      return;
    }
    if (!currency) {
      showAlert("Please Select a Currency", "warning");
      return;
    }
    if (!uploadedFileData) {
      showAlert("Please upload a csv file", "warning");
      return;
    }

    const formData = new FormData();
    formData.append("is_surface", shipmentMode?.product_id);
    formData.append(
      "courier_code",
      shipmentMode?.product_name?.toLowerCase().includes("widect")
        ? "widect"
        : shipmentMode?.parent_vendor?.toLowerCase(),
    );
    formData.append("shipment_type", shipmentType);
    formData.append("booking_type", bookingType);
    formData.append("currency", currency);
    formData.append("document", uploadedFileData);
    setValidateSpinner(true);
    try {
      const res = await checkCSV(formData);
      if (res?.status == 200) {
        setValidated(true);
        setBookingAmount(res?.data?.toal_amount_with_gst);
        showAlert("CSV Data Successfully Validated !!");
      } else if (res?.status == 400 || res?.status == 500) {
        uploadedFile.current.value = null;
        setUploadedFileData(null);
        setFileName("No file chosen");
        showAlert(res?.response?.data?.error, "error");
      } else if (res?.status == 406) {
        if (!res?.response?.data?.errors[0]?.path.includes("[")) {
          showAlert(res?.response?.data?.errors[0]?.msg, "warning");
        } else {
          const apiErrors = res?.response?.data?.errors;
          const errorMap = {};
          apiErrors?.forEach((err) => {
            const path = err.path;
            const match = path.match(/book_csv\[(\d+)\]\.(.+)/);
            if (match) {
              const rowIndex = parseInt(match[1], 10);
              const columnName = match[2];
              if (!errorMap[rowIndex]) errorMap[rowIndex] = {};
              errorMap[rowIndex][columnName] = err?.msg || "Required";
            } else if (err?.path == "courier_code") {
              showAlert(err?.msg, "error");
            }
          });
          setErrors(errorMap);
          setOpen(true);
        }
        uploadedFile.current.value = null;
        setUploadedFileData(null);
        setFileName("No file chosen");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      showAlert(error?.message, "error");
    } finally {
      setValidateSpinner(false);
    }
  };

  const getData = async () => {
    try {
      const response: any = await getShipmentTypesApi();
      if (response?.status == 200) {
        setShipmentTypesData(response?.data?.data);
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
      } else if (response?.response?.status == 406) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error",
        );
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    }
  };

  const getProduct = async () => {
    try {
      const response: any = await productTypesApi(franchiseeId);
      if (response?.status == 200) {
        setSkartProductData(response?.data?.data);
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
      } else if (response?.response?.status == 406) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error",
        );
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    }
  };

  const getLimit = async () => {
    try {
      const res = await getAWBLimit(franchiseeId);
      if (res?.status == 200) {
        setTotalLimit(Number(res?.data?.data?.awb_limit) || 0);
        setRemainingLimit(Number(res?.data?.data?.remaining) || 0);
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (err: any) {
      showAlert(err?.message, "error");
    }
  };

  useEffect(() => {
    let interval;
    if (uploadSpinner) {
      interval = setInterval(() => {
        setProgress((prevProgress) => {
          if (prevProgress >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prevProgress + 10;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [uploadSpinner]);

  useEffect(() => {
    getLimit();
    getData();
    getProduct();
    getCurrencyApi().then((res) => setCurrencyData(res?.data?.data || []));
  }, []);

  useEffect(() => {
    if (location.pathname == "/franchisee/upload_bulk_booking") {
      setShowForm(1);
    } else if (location.pathname == "/franchisee/bulk_booking") {
      setShowForm(2);
    }
  }, [location.pathname]);

  const creditExceeded = Number(bookingAmount) > Number(availableCreditLimit);

  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <>
      <div className="max-w-[820px] mx-auto px-2" data-aos="fade-up">
        {/* Back button */}
        <div
          className="p-2 my-3 cursor-pointer rounded-full shadow-md w-8 bg-white"
          onClick={() => {
            setShowForm(2);
            navigate("/franchisee/bulk_booking");
            getListingData();
          }}
        >
          <Lucide
            icon="ArrowLeft"
            className="w-4 h-4 stroke-2.5 text-mustard"
          />
        </div>

        {/* Main Card */}
        <div className=" border-[2px] border-[#fff] bg-white rounded-2xl shadow-lg overflow-hidden flex flex-col md:flex-row">
          {/* ===== LEFT SIDEBAR ===== */}
          <div className="md:w-[200px] lg:w-[220px] md:flex-shrink-0 flex flex-row md:flex-col border-b md:border-b-0 md:border-r border-gray-100">
            {/* Header — desktop only */}
            <div className="bg-[#636363] px-4 py-5 items-center gap-3 hidden md:flex">
              <div className="bg-white/10 rounded-lg p-1.5">
                <Lucide icon="Package" className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-white font-bold text-base uppercase tracking-wider leading-tight">
                Bulk Booking
              </h2>
            </div>

            {/* Domestic Option */}
            <div
              className={`border-r-[2px] border-r-transparent flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-4 cursor-pointer border-b md:border-b border-b-gray-100 relative transition-colors ${
                bookingType == 2
                  ? "bg-amber-50 !border-r-none lg:!border-r-[#efb847]"
                  : "hover:bg-gray-50"
              }`}
              onClick={() => {
                setCurrency(24);
                setBookingType(2);
              }}
            >
              {bookingType == 2 && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] md:h-auto md:bottom-auto md:right-0 md:top-0 md:w-[3px] bg-amber-400 rounded-t-sm md:rounded-t-none md:rounded-l-sm" />
              )}
              <div
                className={`rounded-xl p-1 md:p-3 flex-shrink-0 ${
                  bookingType == 2 ? "bg-white shadow-sm" : "bg-gray-100"
                }`}
              >
                <Lucide
                  icon="Truck"
                  className={`w-5 h-5 md:w-6 md:h-6 ${bookingType == 2 ? "text-amber-500" : "text-gray-400"}`}
                />
              </div>
              <div>
                <p
                  className={`font-bold text-xs md:text-sm uppercase leading-tight ${
                    bookingType == 2 ? "text-amber-500" : "text-gray-600"
                  }`}
                >
                  Domestic
                </p>
                <p className="text-xs text-gray-400 uppercase leading-tight hidden md:block">
                  Shipments
                </p>
              </div>
            </div>

            {/* International Option */}
            <div
              className={`border-r-[2px] border-r-transparent flex flex-1 md:flex-none items-center justify-center md:justify-start gap-2 md:gap-3 px-2 md:px-4 py-2 md:py-4 cursor-pointer border-b md:border-b border-b-gray-100 relative transition-colors ${
                bookingType == 1
                  ? "bg-amber-50 !border-r-none lg:!border-r-[#efb847]"
                  : "hover:bg-gray-50"
              }`}
              onClick={() => setBookingType(1)}
            >
              {bookingType == 1 && (
                <div className="absolute bottom-0 left-0 right-0 h-[3px] md:h-auto md:bottom-auto md:right-0 md:top-0 md:w-[3px] bg-amber-400 rounded-t-sm md:rounded-t-none md:rounded-l-sm" />
              )}
              <div
                className={`rounded-xl p-1 md:p-3 flex-shrink-0 ${
                  bookingType == 1 ? "bg-white shadow-sm" : "bg-gray-100"
                }`}
              >
                <Lucide
                  icon="Plane"
                  className={`w-4 h-4 md:w-6 md:h-6 ${bookingType == 1 ? "text-amber-500" : "text-gray-400"}`}
                />
              </div>
              <div>
                <p
                  className={`font-bold text-xs md:text-sm uppercase leading-tight ${
                    bookingType == 1 ? "text-amber-500" : "text-gray-600"
                  }`}
                >
                  International
                </p>
                <p className="text-xs text-gray-400 uppercase leading-tight hidden md:block">
                  Shipments
                </p>
              </div>
            </div>

            {/* Delivery Illustration — desktop only */}
            <div className="flex-1 items-end overflow-hidden bg-gradient-to-b from-white to-[#eef2f7] hidden md:flex relative">
              <div className="cloud bookingPlan">
                <img src={booking_plane} className="w-[50px]" />
              </div>

              <div className="Booking_scooteranimate flex justify-center w-full">
                <img src={booking_scooter} className="w-[77px]" alt="" />
              </div>
            </div>
          </div>

          {/* ===== RIGHT PANEL ===== */}
          <div className="flex-1 px-3 pt-4 pb-3 lg:p-6 min-w-0 min-h-[350px] md:min-h-[450px]">
            <Tab.Group
              className="w-full"
              selectedIndex={activeTabIndex}
              onChange={setActiveTabIndex}
            >
              {/* Hidden Tab.List — required by headlessui to register panel indices */}
              <Tab.List className="hidden">
                <Tab>
                  <Tab.Button as="button">Upload</Tab.Button>
                </Tab>
                <Tab>
                  <Tab.Button as="button">Download</Tab.Button>
                </Tab>
              </Tab.List>

              {/* <div className="w-full mb-5 bg-[#fff7e8] px-3 py-2 border-l-[2px] border-[#eeae2b]">
  <h4 className="text-[17px] font-medium text-[#eeae2b] uppercase">
    {bookingType == 2 ? "Domestic Shipments" : "International Shipments"}
  </h4>
</div> */}

              {/* Visible custom tab switcher */}
              <div className="csv-tabs flex p-[3px] sm:p-[5px] bg-[#FAFAFA] rounded-full w-full md:w-fit mb-6 gap-1 border border-[#e3eaf2]">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabIndex(0);
                    handleReset();
                  }}
                  className={`leading-[1.1]  flex flex-1 md:flex-none items-center justify-center gap-1 sm:gap-2 px-[5px] md:px-[10px] lg:px-4 lg:px-5 py-[7px] sm:py-[9px] rounded-full text-[11px] sm:text-sm font-bold transition-all ${
                    activeTabIndex === 0
                      ? "bg-amber-100 border border-amber-300 text-gray-800 shadow-sm"
                      : "bg-white text-gray-400 hover:text-gray-600 border border-[#fff]"
                  }`}
                >
                  <Lucide
                    icon="Upload"
                    className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
                  />
                  UPLOAD CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTabIndex(1);
                    setBookingCount("");
                  }}
                  className={`leading-[1.1] flex flex-1 md:flex-none items-center justify-center gap-1 sm:gap-2  px-[5px] md:px-[10px]  lg:px-4 lg:px-5 py-[7px] sm:py-[9px] rounded-full text-[11px] sm:text-sm font-bold transition-all ${
                    activeTabIndex === 1
                      ? "bg-amber-100 border border-amber-300 text-gray-800 shadow-sm"
                      : "bg-white text-gray-400 hover:text-gray-600 border border-[#fff]"
                  }`}
                >
                  <Lucide
                    icon="Download"
                    className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0"
                  />
                  DOWNLOAD CSV
                </button>
              </div>

              <Tab.Panels>
                {/* ── UPLOAD PANEL ── */}
                <Tab.Panel className="leading-relaxed">
                  {/* 2-column form grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                      <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                        Shipment Type <span className="text-red-500">*</span>
                      </FormLabel>

                      <div className="relative w-full border border-[#E5E7EB] rounded-[8px] flex ">
                        <i className="border-r border-[#E4E4E4] bg-[#FBFBFB] w-[40px] h-[38px] flex items-center justify-center rounded-l-[7px]">
                          <img
                            src={box_booking}
                            className="w-[20px] opacity-50"
                            alt=""
                          />
                        </i>
                        <div className="w-full">
                          <FormSelect
                            className="border-0 rounded-r-[9px] rounded-l-[0px] shadow-none outline-none border-none focus:outline-none focus:ring-0 focus:border-none h-[38px]"
                            value={shipmentType}
                            disabled={validated || validateSpinner}
                            onChange={(e) => setShipmentType(e.target.value)}
                          >
                            <option value="">Select Shipment Type</option>
                            {shipmentTypesData?.map(
                              (type) =>
                                type?.is_active == 1 &&
                                (type?.booking_shipment_type_id == "1" ||
                                  type?.booking_shipment_type_id == "2" ||
                                  (bookingType == 1 &&
                                    type?.booking_shipment_type_id == "6")) && (
                                  <option
                                    key={type?.booking_shipment_type_id}
                                    value={type?.booking_shipment_type_id}
                                  >
                                    {type?.shipment_type}
                                  </option>
                                ),
                            )}
                          </FormSelect>
                        </div>
                      </div>
                    </div>

                    <div>
                      <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                        Courier Services <span className="text-red-500">*</span>
                      </FormLabel>

                      <div className="relative w-full border border-[#E5E7EB] rounded-[8px] flex ">
                        <i className="border-r border-[#E4E4E4] bg-[#FBFBFB] w-[40px] h-[38px] flex items-center justify-center rounded-l-[7px]">
                          <img
                            src={filetext}
                            className="w-[20px] opacity-50"
                            alt=""
                          />
                        </i>
                        <div className="w-full">
                          <FormSelect
                            className="border-0 rounded-r-[9px] rounded-l-[0px] shadow-none outline-none border-none focus:outline-none focus:ring-0 focus:border-none h-[38px]"
                            value={shipmentMode?.product_id || ""}
                            disabled={validated || validateSpinner}
                            onChange={(e) => {
                              const selectedId = e.target.value;
                              const selectedProduct = skartProductData?.find(
                                (type) => type.product_id == selectedId,
                              );
                              setShipmentMode(selectedProduct || {});
                            }}
                          >
                            <option value="">Select Product</option>
                            {skartProductData
                              ?.filter(
                                (item) =>
                                  !item?.parent_vendor
                                    ?.toLowerCase()
                                    ?.includes("dhl") &&
                                  !item?.product_name
                                    ?.toLowerCase()
                                    ?.includes("import") &&
                                  !item?.product_name
                                    ?.toLowerCase()
                                    ?.includes("cargo"),
                              )
                              ?.map(
                                (type) =>
                                  type?.is_active == 1 &&
                                  (bookingType == 1
                                    ? type?.is_international == 1
                                    : type?.is_international == 0) && (
                                    <option
                                      key={type?.product_id}
                                      value={type?.product_id}
                                    >
                                      {type?.product_name}
                                    </option>
                                  ),
                              )}
                          </FormSelect>
                        </div>
                      </div>
                    </div>

                    <div>
                      <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                        Currency <span className="text-red-500">*</span>
                      </FormLabel>
                      <div className="relative w-full border border-[#E5E7EB] rounded-[8px] flex ">
                        <i className="border-r border-[#E4E4E4] bg-[#FBFBFB] w-[40px] h-[38px] flex items-center justify-center rounded-l-[7px]">
                          <img
                            src={wallet}
                            className="w-[20px] opacity-50"
                            alt=""
                          />
                        </i>
                        <div className="w-full">
                          <FormSelect
                            className="border-0 rounded-r-[9px] rounded-l-[0px] shadow-none outline-none border-none focus:outline-none focus:ring-0 focus:border-none h-[38px]"
                            value={currency}
                            disabled={
                              validated || validateSpinner || bookingType == 2
                            }
                            onChange={(e) => setCurrency(e.target.value)}
                          >
                            <option value="">Select Currency Type</option>
                            {currencyData?.map((type) => (
                              <option key={type?.id} value={type?.id}>
                                {type?.currency}
                              </option>
                            ))}
                          </FormSelect>
                        </div>{" "}
                      </div>{" "}
                    </div>

                    <div>
                      <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                        Upload <span className="text-red-500">*</span>
                      </FormLabel>
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
                        <label
                          className="cursor-pointer text-[#303030] bg-[#F1F5F9] border-r border-[#E4E4E4] px-4 py-[9px] text-sm font-medium whitespace-nowrap flex-shrink-0"
                          htmlFor="file-upload"
                        >
                          Choose File
                          <input
                            className="sr-only"
                            id="file-upload"
                            type="file"
                            accept=".csv"
                            disabled={validated || validateSpinner}
                            onChange={handleFileChange}
                            ref={uploadedFile}
                          />
                        </label>
                        <span className="px-3 py-2 text-gray-400 text-sm truncate min-w-0">
                          {fileName}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  {uploadSpinner && progress != 100 && (
                    <div className="h-2 mt-4 rounded-full bg-gray-200 overflow-hidden">
                      <div
                        className="bg-green-500 h-full rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  )}

                  {/* Amount Cards */}
                  {validated && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
                      {/* Estimated Booking Amount */}
                      <div className="bg-green-50 border border-green-200 rounded-xl p-2 flex items-center gap-3">
                        <div className="bg-green-100 rounded-xl p-3 flex-shrink-0">
                          <svg
                            className="w-6 h-6 text-green-600"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
                            <line x1="12" y1="6" x2="12" y2="8" />
                            <line x1="12" y1="16" x2="12" y2="18" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-green-600 uppercase font-semibold tracking-wide leading-tight">
                            Estimated Booking Amount
                          </p>
                          <p className="text-lg font-bold text-green-600 leading-tight mt-0.5">
                            {indianFormat(bookingAmount)}/-
                          </p>
                        </div>
                      </div>

                      {/* Available Credit Limit */}
                      <div
                        className={`${
                          creditExceeded
                            ? "bg-red-50 border-red-200"
                            : "bg-amber-50 border-amber-200"
                        } border rounded-xl p-2 flex items-center gap-3`}
                      >
                        <div
                          className={`${
                            creditExceeded ? "bg-red-100" : "bg-amber-100"
                          } rounded-xl p-3 flex-shrink-0`}
                        >
                          <svg
                            className={`w-6 h-6 ${creditExceeded ? "text-red-500" : "text-amber-500"}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="2" y="5" width="20" height="14" rx="2" />
                            <line x1="2" y1="10" x2="22" y2="10" />
                          </svg>
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-[10px] ${
                              creditExceeded ? "text-red-500" : "text-amber-600"
                            } uppercase font-semibold tracking-wide leading-tight`}
                          >
                            Available Credit Limit
                          </p>
                          <p
                            className={`text-lg font-bold ${
                              creditExceeded ? "text-red-500" : "text-amber-600"
                            } leading-tight mt-0.5`}
                          >
                            {indianFormat(availableCreditLimit)}/-
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex justify-between items-center mt-6">
                    <Button
                      className="bg-white border border-gray-300 text-gray-600 px-6"
                      onClick={handleReset}
                      disabled={uploadSpinner || validateSpinner}
                    >
                      RESET
                    </Button>

                    {validated ? (
                      <Button
                        className="bg-mustard text-white px-8"
                        onClick={checkAcl}
                        disabled={uploadSpinner}
                      >
                        UPLOAD{" "}
                        {uploadSpinner && (
                          <LoadingIcon
                            icon="puff"
                            color="white"
                            className="w-5 h-5 ml-2 stroke-2.5 text-white"
                          />
                        )}
                      </Button>
                    ) : (
                      <Button
                        className="bg-mustard text-white px-8 border-0"
                        onClick={handleValidateCSV}
                        disabled={validateSpinner}
                      >
                        VALIDATE{" "}
                        {validateSpinner && (
                          <LoadingIcon
                            icon="puff"
                            color="white"
                            className="w-5 h-5 ml-2 stroke-2.5 text-white"
                          />
                        )}
                      </Button>
                    )}
                  </div>
                </Tab.Panel>

                {/* ── DOWNLOAD PANEL ── */}
                <Tab.Panel className="leading-relaxed">
                  <div className="pt-2">
                    {bookingType == 1 ? (
                      <div>
                        <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                          COURIER SERVICES{" "}
                          <span className="text-red-500">*</span>
                        </FormLabel>

                        <div className="relative w-full border border-[#E5E7EB] rounded-[8px] flex ">
                          <i className="border-r border-[#E4E4E4] bg-[#FBFBFB] w-[40px] h-[38px] flex items-center justify-center rounded-l-[7px]">
                            <img
                              src={filetext}
                              className="w-[20px] opacity-50"
                              alt=""
                            />
                          </i>
                          <div className="w-full">
                            <FormSelect
                              className="border-0 rounded-r-[9px] rounded-l-[0px] shadow-none outline-none border-none focus:outline-none focus:ring-0 focus:border-none h-[38px]"
                              value={downloadCourier?.product_id || ""}
                              onChange={(e) => {
                                const selectedId = e.target.value;
                                const selectedProduct = skartProductData?.find(
                                  (type) => type.product_id == selectedId,
                                );
                                setDownloadCourier(selectedProduct || {});
                              }}
                            >
                              <option value="">Select Product</option>
                              {skartProductData
                                ?.filter(
                                  (item) =>
                                    !item?.parent_vendor
                                      ?.toLowerCase()
                                      ?.includes("dhl") &&
                                    !item?.product_name
                                      ?.toLowerCase()
                                      ?.includes("import") &&
                                    !item?.product_name
                                      ?.toLowerCase()
                                      ?.includes("cargo"),
                                )
                                ?.map(
                                  (type) =>
                                    type?.is_active == 1 &&
                                    type?.is_international == 1 && (
                                      <option
                                        key={type.product_id}
                                        value={type.product_id}
                                      >
                                        {type.product_name}
                                      </option>
                                    ),
                                )}
                            </FormSelect>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <FormLabel className="text-gray-600 text-xs font-semibold uppercase tracking-wide mb-1">
                          Booking Count <span className="text-red-500">*</span>
                        </FormLabel>
                        <div className="relative w-full border border-[#E5E7EB] rounded-[8px] flex ">
                          <i className="border-r border-[#E4E4E4] bg-[#FBFBFB] w-[40px] h-[38px] flex items-center justify-center rounded-l-[7px]">
                            <img
                              src={filetext}
                              className="w-[20px] opacity-50"
                              alt=""
                            />
                          </i>
                          <div className="w-full">
                            <FormInput
                              className="border-0 rounded-r-[9px] rounded-l-[0px] shadow-none outline-none border-none focus:outline-none focus:ring-0 focus:border-none h-[38px]"
                              maxLength={3}
                              placeholder="Enter Total Booking Count"
                              value={bookingCount}
                              onChange={(e) => {
                                setBookingCount(
                                  e.target.value.replace(/[^0-9]/g, ""),
                                );
                              }}
                            />
                          </div>
                        </div>{" "}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap gap-2">
                      {bookingType == 2 && (
                        <>
                          <span className="bg-[#FEF9ED] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-200 text-amber-500 text-sm font-medium">
                            <FileText size={14} />
                            Remaining AWBs : {remainingLimit}
                          </span>
                          <span className="bg-[#F2FFF2] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-green-300 text-green-600 text-sm font-medium">
                            <FileText size={14} />
                            Total AWBs : {totalLimit}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="mt-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          className="bg-mustard text-white border-0"
                          disabled={
                            (bookingType == 2 && !bookingCount) ||
                            downloadSpinner
                          }
                          onClick={() =>
                            bookingType == 1 ? handleCSV() : handleDownloadCSV()
                          }
                        >
                          DOWNLOAD{" "}
                          {downloadSpinner && (
                            <LoadingIcon
                              icon="puff"
                              color="white"
                              className="w-5 h-5 ml-2 stroke-2.5 text-white"
                            />
                          )}
                        </Button>

                        <div>
                          <Menu>
                            <Menu.Button
                              as={Button}
                              className="sm:w-auto text-white bg-mustard hover:bg-mustard/80"
                              style={{ width: "100%" }}
                            >
                              <Lucide
                                icon="FileText"
                                className="w-4 h-4 mr-2 stroke-2.5"
                              />
                              Download Helper
                              <Lucide
                                icon="ChevronDown"
                                className="w-4 h-4 ml-auto sm:ml-2 stroke-2.5"
                              />
                            </Menu.Button>
                            <Menu.Items className="w-40 max-h-[25vh] overflow-y-auto">
                              {Object.entries(helperUrl).map(([key, url]) => (
                                <div key={key} className="p-1">
                                  <Link
                                    to={url}
                                    target="_blank"
                                    className="font-semibold underline underline-offset-2 hover:no-underline"
                                  >
                                    {beautify(key)}
                                  </Link>
                                </div>
                              ))}
                            </Menu.Items>
                          </Menu>
                        </div>
                      </div>
                    </div>

                    <div className="border border-amber-400 p-2 mt-4 rounded-xl bg-yellow-100">
                      <div className="flex gap-4 mb-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mt-1" />
                        <h3 className="text-lg font-semibold text-amber-500">
                          Note:
                        </h3>
                      </div>
                      <ol className="list-decimal ml-10 text-amber-500">
                        <li>
                          Weight should be in{" "}
                          <span className="font-semibold">Kilograms (kg)</span>.
                        </li>
                        <li>
                          Dimensions should be in{" "}
                          <span className="font-semibold">
                            Centimeters (cm)
                          </span>
                          .
                        </li>
                        <li>
                          Please refer to{" "}
                          <Link
                            to="/franchisee/country"
                            target="_blank"
                            className="font-semibold underline underline-offset-2 hover:no-underline"
                          >
                            Country List
                          </Link>{" "}
                          for the destination country name.
                        </li>
                        <li>
                          Incoterm value for
                          <span className="font-semibold mx-2">
                            DDU (use 1),
                          </span>
                          <span className="font-semibold">DDP (use 2)</span>.
                        </li>
                      </ol>
                    </div>
                  </div>
                </Tab.Panel>
              </Tab.Panels>
            </Tab.Group>
          </div>
        </div>
      </div>

      {open && (
        <BulkCSVModal
          open={open}
          onClose={() => setOpen(false)}
          uploadedFile={uploadedFileDataModal}
          errors={errors}
          shipmentType={shipmentType}
        />
      )}
    </>
  );
};

export default Main;

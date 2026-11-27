import React, { useEffect, useState } from "react";

import cards from "../../../assets/images/icons/cards.png";
import phonepe from "../../../assets/images/icons/phone-pe.png";
import {
  FormCheck,
  FormInput,
  FormLabel,
  FormSelect,
} from "../../../base-components/Form";
import Button from "../../../base-components/Button";
import { getCurrentDate } from "../../../utils";
import {
  cashfreeRechargeInitiateApi,
  cashfreeRechargeVerifyApi,
  getCurrencyApi,
  getFranchiseeDetailsApi,
  getTallyLockedDateApi,
  phonePeRechargeApi,
  sendPaymentLinkApi,
  walletRechargeApi,
} from "../../../AllServices/config.service";
import { useAlert } from "../../../ContextProvider/AlertContext";
// @ts-ignore
import { load } from "@cashfreepayments/cashfree-js";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import { useLocation } from "react-router-dom";
import { commongetrequest } from "../../../AllServices/services";

interface WalletRechargeProps {
  onClose: () => void;
  amount: any;
  method: any;
  setCurrentStep: (step: number) => void;
  setCurrentFaq: (index: number) => void;
  handleFranchisee: () => void;
}

const WalletRecharge: React.FC<WalletRechargeProps> = ({
  onClose,
  amount,
  method,
  setCurrentStep,
  setCurrentFaq,
  handleFranchisee,
}) => {
  let cashfree;
  const { showAlert } = useAlert();
  const { isDirectCust, currencyId, isOverseas, displayName, franchiseeId } = useFranchisee();
  const [spinner, setSpinner] = useState(false);
  const [paymentOption, setPaymentOption] = useState<any>(method || "");
  const [cashFreeAmount, setCashFreeAmount] = useState(
    isDirectCust ? amount : ""
  );
  const [fileName, setFileName] = useState("No file chosen");
  const [selectedFile, setSelectedFile] = useState<any>(null);
  const [bankInitial, setBankInitial] = useState({
    recharge_amount: "",
    utr_no: "",
    utrn_date: getCurrentDate(),
    bank_id: "",
    ...(isOverseas ? { transaction_id: "" } : {}),
  });
  const [bankTransfer, setBankTransfer] = useState(bankInitial);
  const [phonePeAmount, setPhonePeAmount] = useState<any>();
  const [currencyData, setCurrencyData] = useState([]);
  const [lockdata, setLockdata] = useState<any>("");
  const [selectedBankId, setSelectedBankId] = useState<number | "">("");
  const [bName, setBName] = useState<any[]>([]);
const [error, setError] = useState<any>({});
  const [currencyCode, setCurrencyCode] = useState(
    currencyData?.find((item) => item?.id == currencyId)?.currency || "INR"
  );
  const location = useLocation();

  // Payment Link state
  const [paymentLinkForm, setPaymentLinkForm] = useState({
    name: displayName || "",
    email: "",
    mobile: "",
    amount: "",
    remarks: "",
  });
  const [paymentLinkResult, setPaymentLinkResult] = useState<{
    payment_link?: string;
    order_id?: string;
  } | null>(null);
  const [paymentLinkErrors, setPaymentLinkErrors] = useState<Record<string, string>>({});
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [registeredMobile, setRegisteredMobile] = useState("");

  useEffect(() => {
    if (!franchiseeId) return;
    getFranchiseeDetailsApi(franchiseeId)
      .then((res) => {
        const profile = res?.data?.data?.[0];
        if (!profile) return;
        const email = profile.email_id || "";
        const mobile = profile.contacts?.[0]?.mobile_no || "";
        setRegisteredEmail(email);
        setRegisteredMobile(mobile);
        setPaymentLinkForm((prev) => ({
          ...prev,
          email: prev.email || email,
          mobile: prev.mobile || mobile,
        }));
      })
      .catch(() => {});
  }, [franchiseeId]);

  const resetPaymentLinkForm = () => {
    setPaymentLinkForm({ name: displayName || "", email: registeredEmail, mobile: registeredMobile, amount: "", remarks: "" });
    setPaymentLinkResult(null);
    setPaymentLinkErrors({});
  };

  let insitialzeSDK = async function () {
    const hostname = window.location.hostname;
    cashfree = await load({
      mode: hostname == "booking.skart-express.com" ? "production" : "sandbox",
    });
  };
  insitialzeSDK();

  const getSessionId = async () => {
    try {
      let res = await cashfreeRechargeInitiateApi(cashFreeAmount, currencyCode);
      if (res?.data && res?.data?.data?.order_id) {
        return res?.data?.data;
      } else if (res?.request?.status == 400) {
        if (res?.response?.data?.error?.includes("order_amount")) {
          showAlert("Invalid amount entered .", "error");
        } else {
          showAlert(res?.response?.data?.error, "error");
        }
      } else if (res?.request?.status == 401) {
        showAlert("Unauthorized person!", "error");
      } else if (res?.response?.status == 406) {
        showAlert(res?.response?.data?.errors[0]?.msg, "warning");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error"
        );
      }
    } catch (error) {
      showAlert("Something went wrong", "error");
    }
  };

  const bankName = async () => {
    try {
      const res = await commongetrequest("admin/skart-bank-details");
      if (res?.status === 200 && Array.isArray(res?.data?.data)) {
        setBName(res.data.data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    bankName();
  }, []);

  const verifyPayment = async (orderId: string) => {
    try {
      let res = await cashfreeRechargeVerifyApi(orderId);
      if (res?.status == 200) {
        showAlert("Payment success");
        setSpinner(false);
        if (
          isDirectCust &&
          location.pathname != "/franchisee/franchisee_wallet_recharge"
        ) {
          setCurrentStep(3);
          setCurrentFaq(3);
          setPaymentOption();
          onClose();
          handleFranchisee();
        }
        // setSpinner(false);
      } else if (res?.status == 400) {
        showAlert(res?.response?.data?.error, "error");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error"
        );
      }
    } catch (error) {
      showAlert("Payment Verification Failed.", "error");
      setSpinner(false);
    }
  };

  const cashFreeRecharge = async () => {
    if (!cashFreeAmount || cashFreeAmount <= 0) {
      return showAlert("Please Enter Valid Recharge Amount", "error");
    }
    setSpinner(true);

    try {
      const response = await getSessionId();
      if (response) {
        let insitialzeSDK = async function () {
          cashfree = await load({
            mode:
              process.env.NODE_ENV == "development" ? "sandbox" : "production",
          });
        };
        insitialzeSDK();
        let checkoutOptions = {
          paymentSessionId: response?.payment_session_id,
          redirectTarget: "_modal",
        };

        cashfree?.checkout(checkoutOptions)?.then((paymentStatus: any) => {
          // console.log(paymentStatus);

          if (paymentStatus.paymentDetails) {
            verifyPayment(response?.order_id);
          } else if (paymentStatus.error) {
            verifyPayment(response?.order_id);
            showAlert("Payment Failed.", "error");
            setSpinner(false);
            // console.log("Payment failed. Not verifying.");
          }
          setCashFreeAmount("");
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSpinner(false);
    }
  };

  const phonepeRecharge = async () => {
    if (!phonePeAmount || phonePeAmount <= 0) {
      return showAlert("Please Enter Valid Recharge Amount", "error");
    }

    setSpinner(true);
    try {
      const response = await phonePeRechargeApi(phonePeAmount);
      if (response?.data?.data?.instrumentResponse?.redirectInfo?.url) {
        // window.location.href =
        //   response?.data?.data?.instrumentResponse?.redirectInfo?.url;

        window.open(
          response.data.data.instrumentResponse.redirectInfo.url,
          "_blank"
        );
      } else if (response?.request?.status == 401) {
        showAlert("Unauthorized person!", "error");
      } else if (response?.response?.status == 406) {
        showAlert(response?.response?.data?.errors[0]?.msg, "warning");
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error"
        );
      }
    } catch (error) {
      console.log(error);
    } finally {
      setSpinner(false);
    }
  };

  const offlineRecharge = async () => {
    // console.log(bankTransfer);

    if (
      !bankTransfer ||
      !bankTransfer?.recharge_amount ||
      !bankTransfer?.utr_no ||
      !bankTransfer?.utrn_date ||
      !bankTransfer.bank_id
    ) {
      return showAlert("Please fill all the details", "error");
    }

    if (Number(bankTransfer.recharge_amount) <= 0) {
      return showAlert("Please Enter Valid Recharge Amount", "error");
    }
    if (bankTransfer?.utrn_date > getCurrentDate()) {
      return showAlert(
        "Future dates are not allowed. Please enter a valid date.",
        "error"
      );
    }

    const formData = new FormData();
    formData.append("recharge_amount", bankTransfer?.recharge_amount);
    formData.append("utr_no", bankTransfer?.utr_no);
    formData.append("utrn_date", bankTransfer?.utrn_date);
    formData.append("document", selectedFile);
    formData.append("bank_id", bankTransfer.bank_id);
    if (isOverseas && bankTransfer?.transaction_id) {
      formData.append("transaction_id", bankTransfer?.transaction_id);
    }

    setSpinner(true);

    try {
      const response = await walletRechargeApi(formData);
      if (response?.status === 200) {
        showAlert("Wallet Recharge Request Initiated ");
        setBankTransfer(bankInitial);
        setSelectedBankId("");
        setFileName("No file chosen");
        setSelectedFile(null);
      } else if (response?.response?.status == 406) {
        showAlert(response?.response?.data?.errors[0]?.msg, "warning");
      } else if (response?.status == 400) {
        showAlert(
          response?.response?.data?.error || "something went wrong",
          "error"
        );
      } else {
        showAlert(
          response?.data?.message ||
            response?.response?.data?.message ||
            response?.message,
          "error"
        );
      }
    } catch (error) {
      // console.log(error);
      showAlert("something went wrong", "error");
    } finally {
      setSpinner(false);
    }
  };

  const handleFileChange = (event: any) => {
    setSelectedFile(event.target.files[0]);
    const file = event.target.files[0];
    if (file) {
      setFileName(file.name);
    } else {
      setFileName("No file chosen");
    }
  };

  useEffect(() => {
    getCurrencyApi().then((res) => setCurrencyData(res?.data?.data));
    // getTallyLockedDateApi().then((res: any) => {
    //   const onlyDate = new Date(res?.data?.data[0]?.lock_date)
    //   .toISOString()
    //   .split("T")[0];
    //   setLockdata(onlyDate || "");

    // });
    getTallyLockedDateApi().then((res: any) => {
      const apiDate = res?.data?.data[0]?.lock_date; // "2025-12-18T00:00:00.000Z"
  
      // Convert to date parts (UTC-safe)
      const d = new Date(apiDate);
  
      // Add 1 day safely in UTC
      d.setUTCDate(d.getUTCDate() + 1);
  
      // Format back to yyyy-mm-dd without timezone shift
      const formattedDate = d.toISOString().split("T")[0];
  
      setLockdata(formattedDate || "");
      console.log("formated data", formattedDate)
    });
  }, []);

  useEffect(() => {
    setCurrencyCode(
      currencyData?.find((item) => item?.id == currencyId)?.currency || "INR"
    );
  }, [currencyId, currencyData]);

  const validatePaymentLinkForm = () => {
    const errs: Record<string, string> = {};
    if (!paymentLinkForm.name.trim()) errs.name = "Name is required.";
    if (!paymentLinkForm.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentLinkForm.email)) {
      errs.email = "Enter a valid email.";
    }
    if (!paymentLinkForm.mobile.trim()) {
      errs.mobile = "Mobile is required.";
    } else if (!/^[6-9]\d{9}$/.test(paymentLinkForm.mobile)) {
      errs.mobile = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!paymentLinkForm.amount || Number(paymentLinkForm.amount) <= 0) {
      errs.amount = "Enter a valid amount.";
    }
    setPaymentLinkErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const sendPaymentLink = async () => {
    if (!validatePaymentLinkForm()) return;
    setSpinner(true);
    setPaymentLinkResult(null);
    try {
      const response = await sendPaymentLinkApi({
        name: paymentLinkForm.name.trim(),
        email: paymentLinkForm.email.trim(),
        mobile: paymentLinkForm.mobile.trim(),
        amount: Number(paymentLinkForm.amount),
        remarks: paymentLinkForm.remarks.trim() || undefined,
      });
      if (response?.status === 200 && response?.data?.payment_link) {
        setPaymentLinkResult({
          payment_link: response.data.payment_link,
          order_id: response.data.order_id,
        });
        showAlert("Payment link created successfully!");
        setPaymentLinkForm((prev) => ({ name: displayName || "", email: prev.email, mobile: prev.mobile, amount: "", remarks: "" }));
        setPaymentLinkErrors({});
      } else if (response?.response?.status === 406) {
        showAlert(response?.response?.data?.errors?.[0]?.msg, "warning");
      } else {
        showAlert(
          response?.response?.data?.error || response?.data?.message || "Something went wrong",
          "error"
        );
      }
    } catch (err) {
      showAlert("Something went wrong", "error");
    } finally {
      setSpinner(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 p-2 lg:p-6 pt-4 bg-white rounded-lg shadow-md">
      {!isDirectCust && (
        <>
          <h1 className="text-2xl font-semibold ">Recharge Wallet</h1>
          <div className="flex justify-center w-full my-2 border-t border-slate-200 dark:border-darkmode-400"></div>
        </>
      )}

      <div>
        <label className="text-lg text-slate-600 mb-6">
          Please select your preferred payment option.
        </label>

        {!isOverseas && (
          <div className="border rounded-lg mt-2  py-3">
            <FormCheck className="m-3 mt-4 h-10">
              <FormCheck.Input
                id="radio-switch-1"
                type="radio"
                name="vertical_radio_button"
                checked={paymentOption == 1}
                onChange={() => setPaymentOption(1)}
              />
              <FormCheck.Label htmlFor="radio-switch-1">
                Phone Pe
              </FormCheck.Label>
              <img src={phonepe} alt="cards" className="h-8 mx-2" />
            </FormCheck>
            {paymentOption == 1 && (
              <div className=" mx-8 py-2">
                <div className="flex gap-4 item-center justify-between">
                  <FormLabel
                    htmlFor="regular-form-1"
                    className="mt-2 whitespace-nowrap"
                  >
                    Amount{" "}
                    {isOverseas && currencyId
                      ? `(${
                          (
                            currencyData?.find(
                              (item) => item?.id == currencyId
                            ) ?? currencyData?.find((item) => item?.id == 24)
                          )?.symbol || " "
                        })`
                      : "(₹)"}{" "}
                    : <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormInput
                    id="regular-form-1"
                    type="number"
                    maxLength={14}
                    onChange={(e) => setPhonePeAmount(e.target.value)}
                  />

                  <Button
                    onClick={phonepeRecharge}
                    rounded
                    disabled={paymentOption == 1 && spinner}
                    className="w-24 font-medium cursor-pointer focus:ring-4 focus:ring-primary focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-slate-700 dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center disabled:opacity-70 disabled:cursor-not-allowed bg-mustard text-white"
                  >
                    PAY{" "}
                    {paymentOption == 2 && spinner && (
                      <LoadingIcon
                        icon="puff"
                        color="white"
                        className="w-5 h-5 ml-2 stroke-2.5 text-white"
                      />
                    )}
                  </Button>
                </div>
                <div className="text-red-500 mt-2 whitespace-wrap text-xs font-bold">
                  {" "}
                  <p>DISCLAIMER :</p>
                  <p>
                    * PLEASE COMPLETE YOUR PAYMENT WITH IN 15 MINUTES TIME
                    INTERVAL .
                  </p>
                  <p>
                    * PLEASE DO NOT REFRESH THE PAGE OR GO BACK WHILE THE
                    PAYMENT IS BEING PROCESSED.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {
          <div className="border rounded-lg py-3">
            <FormCheck className="m-3 mt-4">
              <FormCheck.Input
                id="radio-switch-2"
                type="radio"
                name="vertical_radio_button"
                checked={paymentOption == 2}
                onChange={() => setPaymentOption(2)}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 items-center">
                <FormCheck.Label htmlFor="radio-switch-2">
                  Pay Using Cashfree Gateway
                </FormCheck.Label>
                <img src={cards} alt="cards" className="h-10" />
              </div>
            </FormCheck>
            {paymentOption == 2 && (
              <div className=" mx-8 py-2">
                <div className="flex gap-4 item-center justify-between">
                  <FormLabel
                    htmlFor="regular-form-1"
                    className="mt-2 whitespace-nowrap"
                  >
                    Amount{" "}
                    {isOverseas && currencyId
                      ? `(${
                          (
                            currencyData?.find(
                              (item) => item?.id == currencyId
                            ) ?? currencyData?.find((item) => item?.id == 24)
                          )?.symbol || " "
                        })`
                      : "(₹)"}{" "}
                    : <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormInput
                    id="regular-form-1"
                    type="number"
                    maxLength={14}
                    value={cashFreeAmount}
                    disabled={
                      isDirectCust &&
                      location.pathname !=
                        "/franchisee/franchisee_wallet_recharge"
                    }
                    onChange={(e) => setCashFreeAmount(e.target.value)}
                  />
                  <Button
                    onClick={cashFreeRecharge}
                    rounded
                    disabled={paymentOption == 2 && spinner}
                    className="w-24 font-medium cursor-pointer focus:ring-4 focus:ring-primary focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-slate-700 dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center disabled:opacity-70 disabled:cursor-not-allowed bg-mustard text-white"
                  >
                    PAY{" "}
                    {paymentOption == 2 && spinner && (
                      <LoadingIcon
                        icon="puff"
                        color="white"
                        className="w-5 h-5 ml-2 stroke-2.5 text-white"
                      />
                    )}
                  </Button>
                </div>
                <div className="text-red-500 mt-2 whitespace-wrap text-xs font-boldtext-xs font-bold">
                  {" "}
                  <p>DISCLAIMER :</p>
                  <p>
                    * PLEASE COMPLETE YOUR PAYMENT WITH IN 15 MINUTES TIME
                    INTERVAL .
                  </p>
                  <p>
                    * PLEASE DO NOT REFRESH THE PAGE OR GO BACK WHILE THE
                    PAYMENT IS BEING PROCESSED.
                  </p>
                  <p>
                    ** Convenience fee Applies on payment methods other than
                    UPI. ( No fee on UPI payments. )
                  </p>
                </div>
              </div>
            )}
          </div>
        }

        {location.pathname == "/franchisee/franchisee_wallet_recharge" && !isOverseas && (
          <div className="border rounded-lg py-3">
            <FormCheck className="m-3 mt-4 h-10">
              <FormCheck.Input
                id="radio-switch-4"
                type="radio"
                name="vertical_radio_button"
                checked={paymentOption == 4}
                onChange={() => {
                  setPaymentOption(4);
                  setPaymentLinkResult(null);
                  if (!paymentLinkForm.name && displayName) {
                    setPaymentLinkForm((prev) => ({ ...prev, name: displayName }));
                  }
                }}
              />
              <FormCheck.Label htmlFor="radio-switch-4">
                Send Payment Link
              </FormCheck.Label>
              <img src={phonepe} alt="phonepe" className="h-8 mx-2" />
            </FormCheck>

            {paymentOption == 4 && (
              <div className="mx-8 py-2 space-y-3">
                {/* Name */}
                <div className="grid grid-cols-2 items-start gap-2">
                  <FormLabel htmlFor="pl-name" className="mt-2 whitespace-nowrap">
                    Name : <span className="text-red-500">*</span>
                  </FormLabel>
                  <div>
                    <FormInput
                      id="pl-name"
                      type="text"
                      value={paymentLinkForm.name}
                      onChange={(e) =>
                        setPaymentLinkForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className={paymentLinkErrors.name ? "border-red-500" : ""}
                    />
                    {paymentLinkErrors.name && (
                      <p className="text-red-500 text-xs mt-1">{paymentLinkErrors.name}</p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div className="grid grid-cols-2 items-start gap-2">
                  <FormLabel htmlFor="pl-email" className="mt-2 whitespace-nowrap">
                    Email : <span className="text-red-500">*</span>
                  </FormLabel>
                  <div>
                    <FormInput
                      id="pl-email"
                      type="email"
                      value={paymentLinkForm.email}
                      onChange={(e) =>
                        setPaymentLinkForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className={paymentLinkErrors.email ? "border-red-500" : ""}
                    />
                    {paymentLinkErrors.email && (
                      <p className="text-red-500 text-xs mt-1">{paymentLinkErrors.email}</p>
                    )}
                  </div>
                </div>

                {/* Mobile */}
                <div className="grid grid-cols-2 items-start gap-2">
                  <FormLabel htmlFor="pl-mobile" className="mt-2 whitespace-nowrap">
                    Mobile : <span className="text-red-500">*</span>
                  </FormLabel>
                  <div>
                    <FormInput
                      id="pl-mobile"
                      type="tel"
                      maxLength={10}
                      value={paymentLinkForm.mobile}
                      onChange={(e) =>
                        setPaymentLinkForm((prev) => ({
                          ...prev,
                          mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                        }))
                      }
                      className={paymentLinkErrors.mobile ? "border-red-500" : ""}
                    />
                    {paymentLinkErrors.mobile && (
                      <p className="text-red-500 text-xs mt-1">{paymentLinkErrors.mobile}</p>
                    )}
                  </div>
                </div>

                {/* Amount */}
                <div className="grid grid-cols-2 items-start gap-2">
                  <FormLabel htmlFor="pl-amount" className="mt-2 whitespace-nowrap">
                    Amount (₹) : <span className="text-red-500">*</span>
                  </FormLabel>
                  <div>
                    <FormInput
                      id="pl-amount"
                      type="number"
                      min={1}
                      value={paymentLinkForm.amount}
                      onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || Number(val) > 0)
                          setPaymentLinkForm((prev) => ({ ...prev, amount: val }));
                      }}
                      className={paymentLinkErrors.amount ? "border-red-500" : ""}
                    />
                    {paymentLinkErrors.amount && (
                      <p className="text-red-500 text-xs mt-1">{paymentLinkErrors.amount}</p>
                    )}
                  </div>
                </div>

                {/* Remarks (optional) */}
                <div className="grid grid-cols-2 items-start gap-2">
                  <FormLabel htmlFor="pl-remarks" className="mt-2 whitespace-nowrap">
                    Remarks :
                  </FormLabel>
                  <FormInput
                    id="pl-remarks"
                    type="text"
                    value={paymentLinkForm.remarks}
                    onChange={(e) =>
                      setPaymentLinkForm((prev) => ({ ...prev, remarks: e.target.value }))
                    }
                  />
                </div>

                {/* Generated link display */}
                {paymentLinkResult?.payment_link && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mt-2">
                    <p className="text-green-700 text-sm font-semibold mb-1">
                      Payment link generated successfully!
                    </p>
                    <p className="text-xs text-gray-600 mb-2">
                      Share this link with the customer. It expires in 24 hours.
                    </p>
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        readOnly
                        value={paymentLinkResult.payment_link}
                        className="flex-1 text-xs border rounded px-2 py-1 bg-white text-gray-700"
                      />
                      <Button
                        onClick={() => {
                          navigator.clipboard.writeText(paymentLinkResult.payment_link || "");
                          showAlert("Link copied!");
                        }}
                        rounded
                        className="text-xs px-3 py-1 bg-mustard text-white whitespace-nowrap"
                      >
                        Copy
                      </Button>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4 mt-2">
                  {paymentLinkResult?.payment_link ? (
                    <Button
                      onClick={resetPaymentLinkForm}
                      rounded
                      className="font-medium cursor-pointer focus:ring-4 focus:ring-primary focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-slate-700 dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center bg-mustard text-white px-4"
                    >
                      Refresh
                    </Button>
                  ) : (
                    <Button
                      onClick={sendPaymentLink}
                      rounded
                      disabled={paymentOption == 4 && spinner}
                      className="font-medium cursor-pointer focus:ring-4 focus:ring-primary focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-slate-700 dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center disabled:opacity-70 disabled:cursor-not-allowed bg-mustard text-white px-4"
                    >
                      Send Link{" "}
                      {paymentOption == 4 && spinner && (
                        <LoadingIcon
                          icon="puff"
                          color="white"
                          className="w-5 h-5 ml-2 stroke-2.5 text-white inline-block"
                        />
                      )}
                    </Button>
                  )}
                </div>

                <div className="text-red-500 mt-2 text-xs font-bold">
                  <p>DISCLAIMER :</p>
                  <p>* The payment link will be valid for 24 hours only.</p>
                  <p>* PhonePe will notify the customer via SMS/Email with the payment link.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {(isOverseas || !isDirectCust) &&
          location.pathname == "/franchisee/franchisee_wallet_recharge" && (
            <div className="border rounded-lg py-3">
              <FormCheck className="m-3 mt-4 h-10">
                <FormCheck.Input
                  id="radio-switch-3"
                  type="radio"
                  name="vertical_radio_button"
                  checked={paymentOption == 3}
                  onChange={() => setPaymentOption(3)}
                />
                <FormCheck.Label htmlFor="radio-switch-3">
                  Direct Bank Transfer {!isOverseas ? "(NEFT/IMPS)" : ""}
                </FormCheck.Label>
              </FormCheck>
              {paymentOption == 3 && (
                <div className="space-y-4 my-4">
                  <div className="grid grid-cols-2  mx-8 item-center justify-between">
                    <FormLabel  htmlFor="regular-form-1" className="mt-2 whitespace-nowrap">
                      Bank Name{" "}:{" "}<span className="text-red-400">*</span>
                    </FormLabel>
                    <FormSelect
                      id="bank_id"
                      value={selectedBankId}
                      className={error?.bank_id ? "border-red-500" : ""}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                        const value = e.target.value;
                        setSelectedBankId(value ? Number(value) : "");
                        setBankTransfer((prev) => ({
                          ...prev,
                          bank_id: value,
                        }));
                        setError((pre) => ({ ...pre, bank_id: "" }));
                      }}
                    >
                      <option value="">Select Bank Name</option>
                      {bName.map((bank) => (
                        <option key={bank.id} value={bank.id}>
                          {bank.bank_name}
                        </option>
                      ))}
                    </FormSelect>
                  </div>
                  <div className="grid grid-cols-2 mx-8 item-center justify-between">
                    <FormLabel
                      htmlFor="regular-form-1"
                      className="mt-2 whitespace-nowrap"
                    >
                      Amount{" "}
                      {isOverseas && currencyId
                        ? `(${
                            (
                              currencyData?.find(
                                (item) => item?.id == currencyId
                              ) ?? currencyData?.find((item) => item?.id == 24)
                            )?.symbol || " "
                          })`
                        : "(₹)"}{" "}
                      : <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormInput
                      id="regular-form-1"
                      type="number"
                      maxLength={14}
                      value={bankTransfer?.recharge_amount}
                      onChange={(e) =>
                        setBankTransfer((prev) => ({
                          ...prev,
                          recharge_amount: e.target.value,
                        }))
                      }
                    />
                  </div>
                  
                  <div className="grid grid-cols-2  mx-8 item-center justify-between">
                    <FormLabel
                      htmlFor="regular-form-1"
                      className="mt-2 whitespace-nowrap"
                    >
                      {isOverseas ? "Transaction Id " : "UTR No. "} :{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormInput
                      id="regular-form-1"
                      type="text"
                      value={bankTransfer?.utr_no}
                      onChange={(e) =>
                        setBankTransfer((prev) => ({
                          ...prev,
                          utr_no: e.target.value,
                        }))
                      }
                    />
                  </div>
                  {isOverseas ? (
                    <div className="grid grid-cols-2  mx-8 item-center justify-between">
                      <FormLabel
                        htmlFor="regular-form-1"
                        className="mt-2 whitespace-nowrap"
                      >
                        Swift Code :
                      </FormLabel>
                      <FormInput
                        id="regular-form-1"
                        type="text"
                        value={bankTransfer?.transaction_id}
                        onChange={(e) =>
                          setBankTransfer((prev) => ({
                            ...prev,
                            transaction_id: e.target.value,
                          }))
                        }
                      />
                    </div>
                  ) : null}
                  <div className="grid grid-cols-2  mx-8 item-center justify-between">
                    <FormLabel
                      htmlFor="regular-form-1"
                      className="mt-2 whitespace-nowrap"
                    >
                      {isOverseas ? "Transaction " : "UTRN "} Date{" "}
                      <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormInput
                      id="regular-form-1"
                      type="date"
                      value={bankTransfer?.utrn_date}
                      min={lockdata}
                      max={getCurrentDate()}
                      onChange={(e) =>
                        setBankTransfer((prev) => ({
                          ...prev,
                          utrn_date: e.target.value,
                        }))
                      }
                    />
                  </div>

                  {/* <div className="col-span-12 sm:col-span-12">
                <FormLabel htmlFor="modal-form-4">Upload CSV</FormLabel>
                <FormInput
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  // onChange={handleFileChange}
                />
              </div> */}
                  <div className="grid grid-cols-2 mx-8 item-center justify-between">
                    <FormLabel
                      htmlFor="regular-form-1"
                      className="mt-2 whitespace-nowrap"
                    >
                      Upload File
                    </FormLabel>
                    <div className=" flex border-2 border-l-none  rounded-lg">
                      <label
                        className="cursor-pointer bg-mustard text-white px-4 py-3 rounded-l-lg"
                        htmlFor="file-upload"
                      >
                        File
                        <input
                          className="sr-only"
                          id="file-upload"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileChange}
                        />
                      </label>
                      <div className="p-2 pt-3 text-gray-500 whitespace-nowrap overflow-hidden overflow-ellipsis">
                        {fileName}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-4 mx-8">
                    <Button
                      onClick={() => offlineRecharge()}
                      rounded
                      disabled={paymentOption == 3 && spinner}
                      className="w-24 font-medium cursor-pointer focus:ring-4 focus:ring-primary focus:ring-opacity-20 focus-visible:outline-none dark:focus:ring-slate-700 dark:focus:ring-opacity-50 [&:hover:not(:disabled)]:bg-opacity-90 [&:hover:not(:disabled)]:border-opacity-90 [&:not(button)]:text-center disabled:opacity-70 disabled:cursor-not-allowed bg-mustard text-white"
                    >
                      PAY{" "}
                      {paymentOption == 3 && spinner && (
                        <LoadingIcon
                          icon="puff"
                          color="white"
                          className="w-5 h-5 ml-2 stroke-2.5 text-white"
                        />
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  );
};

export default WalletRecharge;
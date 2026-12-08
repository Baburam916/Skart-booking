import React, { useEffect, useRef, useState } from "react";
import {
  FormInput,
  FormLabel,
  FormTextarea,
  InputGroup,
} from "../../../base-components/Form";
import { Phone, Mail, MapPin, Coins, Shield, Wallet, Home } from "lucide-react";
import Button from "../../../base-components/Button";
import {
  getCountryApi,
  editProfileSendOtpApi,
  editProfileVerifyOtpApi,
  getCurrencyApi,
  getFranchiseeDetailsApi,
} from "../../../AllServices/config.service";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import CommonModal from "../../../components/CommonModal";
import { useAlert } from "../../../ContextProvider/AlertContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import Lucide from "../../../base-components/Lucide";
import { downloadAttachment } from "../../../utils";
import AOS from "aos";
import "aos/dist/aos.css";

import profile_scooter from "../../../assets/images/booking_scooter.png";

const main = () => {
  const { showAlert } = useAlert();
  const { franchiseeId } = useFranchisee();
  const [data, setData] = useState<any>({});
  const [formData, setFormData] = useState({
    secondaryMobile: "",
    secondaryEmail: "",
    address: "",
    two_fac_auth: 0,
    emails: {
      ops: "",
      cs: "",
      finance: "",
      info: "",
      promo: "",
      auth: "",
    },
  });
  const [otpModal, setOtpModal] = useState(false);
  const refs = useRef([]);
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [startTimer, setStartTimer] = useState(false);
  const [timer, setTimer] = useState(60);
  const minutes = Math.floor(timer / 60);
  const remainingSeconds = timer % 60;
  const [sendOtpSpinner, setSendOtpSpinner] = useState(false);
  const [verifyOtpSpinner, setVerifyOtpSpinner] = useState(false);
  const [resendOtpSpinner, setResendOtpSpinner] = useState(false);
  const [currencyData, setCurrencyData] = useState([]);
  const [countryIcon, setCountryIcon] = useState({});
  const [pincode, setPincode] = useState();
  const fetchData = async () => {
    try {
      const res = await getFranchiseeDetailsApi(franchiseeId);
      if (res?.status == 200) {
        setCountryIcon(res?.data?.data[0]?.billing_address);
        countryData(res?.data?.data[0]?.billing_address);
        const allData = res?.data?.data[0];
        setData(allData);
        setFormData((prev) => ({
          ...prev,
          address: allData?.communication_address?.address || "",
          secondaryMobile: allData?.contacts?.[1]?.mobile_no || "",
          secondaryEmail: allData?.secondary_email || "",
          two_fac_auth: allData?.two_fac_auth || 0,
          emails: {
            ops: allData?.emails?.ops || allData?.email_id || "",
            cs: allData?.emails?.cs || allData?.email_id || "",
            finance: allData?.emails?.finance || allData?.email_id || "",
            info: allData?.emails?.info || allData?.email_id || "",
            promo: allData?.emails?.promo || allData?.email_id || "",
            auth: allData?.emails?.auth || allData?.email_id || "",
          },
        }));
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      console.log(error?.message);
    }
  };

  const countryData = async (data: any) => {
    try {
      const res = await getCountryApi();
      if (res?.status == 200) {
        const singleCountry = res?.data?.data?.find(
          (elem: any) =>
            elem?.country_name?.toLowerCase() ==
            data?.country_name?.toLowerCase(),
        );
        setCountryIcon(singleCountry?.country_code || "IN");
        setPincode(singleCountry?.isd_code || "91");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      console.log(error?.message);
    }
  };

  const handleSendOtp = async () => {
    if (
      !formData?.address &&
      !formData?.secondaryMobile &&
      !formData?.secondaryEmail
    ) {
      showAlert(
        "Please provide at least one of the following: Address, Secondary Mobile or Secondary Email.",
        "warning",
      );
      return;
    }

    try {
      const res = await editProfileSendOtpApi({
        franchisee_id: franchiseeId || "",
        address: formData?.address || "",
        number: formData?.secondaryMobile || "",
        secondary_email: formData?.secondaryEmail || "",
        two_fac_auth: formData?.two_fac_auth || 0,
        emails: formData?.emails,
      });
      if (res?.status == 200) {
        setOtpModal(true);
        setStartTimer(true);
        setTimer(300);
        showAlert(res?.data?.message);
      } else if (res?.status == 406) {
        showAlert(res?.response?.data?.errors[0]?.msg, "error");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      console.log(error?.message);
    } finally {
      setSendOtpSpinner(false);
      setVerifyOtpSpinner(false);
      setResendOtpSpinner(false);
    }
  };
  const handleVerifyOtp = async () => {
    setVerifyOtpSpinner(true);
    try {
      const res = await editProfileVerifyOtpApi({
        franchisee_id: franchiseeId || "",
        otp: otp?.join(""),
      });
      if (res?.status == 200) {
        showAlert(res?.data?.message);
        fetchData();
        setOtpModal(false);
      } else if (res?.status == 203) {
        showAlert(res?.data?.message, "error");
      } else if (res?.status == 406) {
        showAlert(res?.response?.data?.errors[0]?.msg, "error");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      console.log(error?.message);
    } finally {
      setVerifyOtpSpinner(false);
    }
  };

  const handleChange = (index: any, event: any) => {
    const newOTP = [...otp];
    newOTP[index] = event.target.value;
    setOtp(newOTP);
    if (event.target.value && index < otp.length - 1) {
      refs.current[index + 1].focus();
    }
  };
  const handleKeyPress = (index: any, event: any) => {
    if (event.key === " ") {
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      refs.current[index - 1].focus();
    }

    if (
      (event.key === "Enter" || event.key === "NumpadEnter") &&
      index == otp.length - 1 &&
      otp.join("").length == 6
    ) {
      handleVerifyOtp();
    }
  };
  const checklength = () => {
    const data = otp?.filter((item) => {
      if (item) {
        return item;
      }
    });
    return data?.length == 4;
  };

  const ModalDescription = (
    <>
      <p className="text-center">Enter 4-digit OTP</p>
      <div className="flex justify-center mt-4">
        <div className="flex space-x-4">
          {otp?.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e)}
              onKeyDown={(e) => handleKeyPress(index, e)}
              className="w-10 h-10 shadow-lg  text-center text-primary  border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
              ref={(input) => (refs.current[index] = input)}
            />
          ))}
        </div>
      </div>

      <div className="pt-6 px-12 text-center">
        {startTimer ? (
          <p>
            RESEND OTP IN: {minutes < 10 ? `0${minutes}` : minutes}:
            {remainingSeconds < 10 ? `0${remainingSeconds}` : remainingSeconds}
          </p>
        ) : (
          <Button
            className="w-full bg-mustard text-white"
            onClick={() => {
              setResendOtpSpinner(true);
              handleSendOtp();
            }}
            disabled={resendOtpSpinner}
          >
            Resend OTP
            {resendOtpSpinner && (
              <LoadingIcon
                icon="puff"
                color="white"
                className="w-5 h-5 ml-2 stroke-2.5 text-white"
              />
            )}
          </Button>
        )}
      </div>
    </>
  );

  const ModalFooter = (
    <>
      <Button
        className="bg-mustard text-white"
        disabled={!checklength(otp) || verifyOtpSpinner}
        onClick={handleVerifyOtp}
      >
        Verify
        {verifyOtpSpinner && (
          <LoadingIcon
            icon="puff"
            color="white"
            className="w-5 h-5 ml-2 stroke-2.5 text-white"
          />
        )}
      </Button>
    </>
  );

  useEffect(() => {
    if (!otpModal) {
      setOtp(["", "", "", ""]);
    }
  }, [otpModal]);

  useEffect(() => {
    if (timer == 0) {
      setStartTimer(false);
      // setResendOtp(true);
      setTimer(60);
    } else {
      if (startTimer) {
        //   setResendOtp(false);
        const value = setInterval(() => {
          if (timer > 0) {
            setTimer((prevSeconds) => prevSeconds - 1);
          }
        }, 1000);
        return () => clearInterval(value);
      }
    }
  }, [timer, startTimer]);

  useEffect(() => {
    getCurrencyApi().then((res) => setCurrencyData(res?.data?.data || []));
    fetchData();
  }, []);
  useEffect(() => {}, []);

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  useEffect(() => {
    AOS.init({
      duration: 1000,
      once: true,
      offset: 100,
    });
  }, []);

  return (
    <div
      className="profile-page max-w-8xl mx-auto bg-white  rounded-lg lg:p-8 p-2 my-4"
      data-aos="fade-up"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4" data-aos="fade-up">
          <div className="w-[55px] h-[55px] bg-[#FFE9B7] rounded-xl flex items-center justify-center flex-shrink-0">
            <img src={profile_scooter} className="!max-w-[37px]" alt="" />
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-medium">
              COMPANY PROFILE
            </p>
            <h1 className="text-xl font-bold text-mustard">
              {data?.franchisee_name}
            </h1>
          </div>
        </div>
        <div className="flex gap-3 flex-wrap" data-aos="fade-up">
          <Button
            className="border-none bg-mustard text-white flex items-center gap-2 py-2 px-2 lg:px-4 rounded-md flex-1 sm:flex-none justify-center"
            onClick={() =>
              downloadAttachment(
                "https://skartnew-dev.s3.ap-southeast-1.amazonaws.com/T%26C/1747808227508-KnowYourCustomer.docx",
                "KYC Form",
              )
            }
          >
            <Lucide icon="Contact" className="h-4 w-4 stroke-2.5 text-white" />
            KYC Form
          </Button>
          <Button
            className="border-none bg-mustard text-white flex items-center gap-2 py-2 px-2 lg:px-4 rounded-md flex-1 sm:flex-none justify-center"
            onClick={() =>
              downloadAttachment(
                "https://skartnew-dev.s3.amazonaws.com/T%26C/1747808212576-Skart_Authority.pdf",
                "Authorization Letter",
              )
            }
          >
            <Lucide
              icon="FolderKey"
              className="h-4 w-4 stroke-2.5 text-white"
            />
            Authorization
          </Button>
        </div>
      </div>

      {/* Top card grid: Mobile + Email */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"
        data-aos="fade-up"
      >
        {/* Mobile Number Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <Phone className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">Mobile Number</h2>
          </div>
          <div className="space-y-3">
            <div>
              <FormLabel className="block text-sm text-gray-600 mb-0">
                Primary
              </FormLabel>
              <InputGroup>
                <InputGroup.Text className="flex items-center justify-center">
                  <img
                    src={`https://flagsapi.com/${countryIcon}/flat/32.png`}
                    alt="flag"
                    className="mr-1 w-6 h-5"
                  />
                  +{pincode}
                </InputGroup.Text>
                <FormInput
                  type="text"
                  value={data?.contacts?.[0]?.mobile_no || ""}
                  disabled
                  className="w-full shadow-none z-0"
                />
              </InputGroup>
            </div>
            <div>
              <FormLabel className="block text-sm text-gray-600 mb-0">
                Secondary
              </FormLabel>
              <InputGroup>
                <InputGroup.Text className="flex items-center justify-center">
                  <img
                    src={`https://flagsapi.com/${countryIcon}/flat/32.png`}
                    alt="flag"
                    className="mr-1 w-6 h-5"
                  />
                  +{pincode}
                </InputGroup.Text>
                <FormInput
                  type="tel"
                  value={formData?.secondaryMobile || ""}
                  maxLength={10}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      secondaryMobile: e.target.value.replace(/[^0-9.]/g, ""),
                    }))
                  }
                  placeholder="Enter secondary mobile number"
                  className="w-full shadow-none z-0"
                />
              </InputGroup>
            </div>
          </div>
        </div>

        {/* Email Address Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <Mail className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">Email Address</h2>
          </div>
          <div className="space-y-3">
            <div>
              <FormLabel className="block text-sm text-gray-600 mb-0">
                Primary
              </FormLabel>
              <InputGroup>
                <InputGroup.Text className="flex items-center justify-center">
                  <Mail className="w-4 h-4 text-gray-500" />
                </InputGroup.Text>
                <FormInput
                  type="email"
                  value={data?.email_id || ""}
                  disabled
                  className="w-full shadow-none z-0"
                />
              </InputGroup>
            </div>
            <div>
              <FormLabel className="block text-sm text-gray-600 mb-0">
                Secondary
              </FormLabel>
              <InputGroup>
                <InputGroup.Text className="flex items-center justify-center">
                  <Mail className="w-4 h-4 text-gray-500" />
                </InputGroup.Text>
                <FormInput
                  type="email"
                  value={formData.secondaryEmail}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      secondaryEmail: e.target.value,
                    }))
                  }
                  placeholder="Enter secondary email address"
                  className="w-full shadow-none z-0"
                />
              </InputGroup>
              {formData?.secondaryEmail &&
                !emailRegex.test(formData?.secondaryEmail) && (
                  <p className="text-red-500 text-xs mt-1">
                    Please enter a valid email address.
                  </p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* Currency + GST */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"
        data-aos="fade-up"
      >
        {/* Currency Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <Wallet className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">Currency</h2>
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Selected Currency
            </FormLabel>
            <select
              disabled
              value={data?.currency || ""}
              className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-700 text-sm focus:outline-none shadow-none"
            >
              <option value="">
                {currencyData?.find((item: any) => item?.id == data?.currency)
                  ?.currency || "N.A."}
              </option>
              {currencyData?.map((item: any) => (
                <option key={item?.id} value={item?.id}>
                  {item?.currency}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* GST Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <Coins className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">G.S.T</h2>
          </div>
          <div className="space-y-3">
            <div>
              <FormLabel className="block text-sm text-gray-600 mb-0">
                G.S.T Status
              </FormLabel>
              <FormInput
                type="text"
                value={
                  data?.gst_status == 1
                    ? "Registered"
                    : data?.gst_status == 2
                      ? "Un-Registered"
                      : "Not specified"
                }
                disabled
                className="w-full shadow-none"
              />
            </div>
            {data?.gst_status == 1 && (
              <div>
                <FormLabel className="block text-sm text-gray-600 mb-0">
                  G.S.T Number
                </FormLabel>
                <FormInput
                  type="text"
                  value={data?.gstin || ""}
                  disabled
                  className="w-full shadow-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Billing + Communication Address */}
      <div
        className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4"
        data-aos="fade-up"
      >
        {/* Billing Address Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <MapPin className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">Billing Address</h2>
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              G.S.T Address
            </FormLabel>
            <FormTextarea
              value={[
                data?.billing_address?.address,
                data?.billing_address?.address2,
                data?.billing_address?.city,
                data?.billing_address?.state,
                data?.billing_address?.pincode,
              ]
                .filter(Boolean)
                .join(", ")}
              disabled
              rows={2}
              className="w-full border border-gray-200 shadow-none resize-none"
            />
          </div>
        </div>

        {/* Communication Address Card */}
        <div className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative ">
          <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
            <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
              <Home className="w-4 h-4 text-mustard stroke-2.5" />
            </div>
            <h2 className="text-mustard font-semibold">
              Communication Address
            </h2>
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Full Address
            </FormLabel>
            <FormTextarea
              value={formData?.address || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  address: e.target.value,
                }))
              }
              placeholder="Enter your complete address"
              rows={2}
              className="w-full shadow-none resize-none"
            />
          </div>
        </div>
      </div>

      {/* Customize Emails Card */}
      <div
        className="border border-gray-100 rounded-xl p-3 bg-[linear-gradient(155deg,_#FFFAF4_0%,_#fdfdfd_30%,_#fff_100%)] relative "
        data-aos="fade-up"
      >
        <div className="flex items-center gap-2 pb-[9px] mb-2 border-b border-[#f2f2f2]">
          <div className="w-8 h-8 bg-[#fff3db] rounded-[8px] flex items-center justify-center">
            <Mail className="w-4 h-4 text-mustard stroke-2.5" />
          </div>
          <h2 className="text-mustard font-semibold">Customize Emails</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Operation
            </FormLabel>
            <FormInput
              id="opsEmail"
              type="email"
              value={formData?.emails?.ops || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emails: { ...prev.emails, ops: e.target.value },
                }))
              }
              placeholder="Enter Operation email address"
              className="w-full shadow-none z-0"
            />
            {formData?.emails?.ops &&
              !emailRegex.test(formData?.emails?.ops) && (
                <p className="text-red-500 text-xs mt-1">
                  Please enter a valid email address.
                </p>
              )}
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Customer Service
            </FormLabel>
            <FormInput
              id="csEmail"
              type="email"
              value={formData?.emails?.cs || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emails: { ...prev.emails, cs: e.target.value },
                }))
              }
              placeholder="Enter Customer Service email address"
              className="w-full shadow-none z-0"
            />
            {formData?.emails?.cs && !emailRegex.test(formData?.emails?.cs) && (
              <p className="text-red-500 text-xs mt-1">
                Please enter a valid email address.
              </p>
            )}
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Finance
            </FormLabel>
            <FormInput
              id="financeEmail"
              type="email"
              value={formData?.emails?.finance || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emails: { ...prev.emails, finance: e.target.value },
                }))
              }
              placeholder="Enter Finance email address"
              className="w-full shadow-none"
            />
            {formData?.emails?.finance &&
              !emailRegex.test(formData?.emails?.finance) && (
                <p className="text-red-500 text-xs mt-1">
                  Please enter a valid email address.
                </p>
              )}
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Informative
            </FormLabel>
            <FormInput
              id="infoEmail"
              type="email"
              value={formData?.emails?.info || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emails: { ...prev.emails, info: e.target.value },
                }))
              }
              placeholder="Enter Informative email address"
              className="w-full shadow-none"
            />
            {formData?.emails?.info &&
              !emailRegex.test(formData?.emails?.info) && (
                <p className="text-red-500 text-xs mt-1">
                  Please enter a valid email address.
                </p>
              )}
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Promotional
            </FormLabel>
            <FormInput
              id="promoEmail"
              type="email"
              value={formData?.emails?.promo || ""}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  emails: { ...prev.emails, promo: e.target.value },
                }))
              }
              placeholder="Enter Promotional email address"
              className="w-full shadow-none"
            />
            {formData?.emails?.promo &&
              !emailRegex.test(formData?.emails?.promo) && (
                <p className="text-red-500 text-xs mt-1">
                  Please enter a valid email address.
                </p>
              )}
          </div>
          <div>
            <FormLabel className="block text-sm text-gray-600 mb-0">
              Authentication
            </FormLabel>
            <FormInput
              id="authEmail"
              type="email"
              value={formData?.emails?.auth || ""}
              disabled
              placeholder="Enter Authentication email address"
              className="w-full shadow-none"
            />
          </div>
        </div>
      </div>

      {/* Two Factor Auth + Update Button */}
      <div
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-2 mt-2"
        data-aos="fade-up"
      >
        <div className="flex items-start gap-2">
          <input
            type="checkbox"
            id="two-factor-auth"
            checked={!!formData?.two_fac_auth}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                two_fac_auth: e.target.checked ? 1 : 0,
              }))
            }
            className="w-5 h-5 lg:w-6 lg:h-6 rounded border-gray-300 cursor-pointer accent-mustard flex-shrink-0"
          />
          <div className="leading-[11px]">
            <label
              htmlFor="two-factor-auth"
              className="font-semibold text-gray-700 text-[13px] cursor-pointer"
            >
              Two Factor Authentication
            </label>
            <p className="text-sm text-gray-500">
              adds an extra layer of security
            </p>
          </div>
        </div>
        <Button
          className="border-none bg-mustard text-white flex items-center justify-center gap-2 px-6 py-2 rounded-lg w-full sm:w-auto"
          onClick={() => {
            setSendOtpSpinner(true);
            handleSendOtp();
          }}
          disabled={sendOtpSpinner}
        >
          <Shield className="w-4 h-4 text-white" />
          Update Profile
          {sendOtpSpinner && (
            <LoadingIcon
              icon="puff"
              color="white"
              className="w-5 h-5 ml-1 stroke-2.5 text-white"
            />
          )}
        </Button>
      </div>

      {otpModal && (
        <CommonModal
          open={otpModal}
          setOpen={setOtpModal}
          title={"OTP VERIFICATION"}
          description={ModalDescription}
          footer={ModalFooter}
          sticky={true}
          size="md"
        />
      )}
    </div>
  );
};

export default main;

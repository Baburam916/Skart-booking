import { useState, useRef, useEffect } from "react";
import Button from "../../../base-components/Button";
import Table from "../../../base-components/Table";
import CommonTable from "../../../components/CommonTable/CommonTable";
import {
  FormCheck,
  FormInput,
  FormLabel,
  FormTextarea,
} from "../../../base-components/Form";
import { useAlert } from "../../../ContextProvider/AlertContext";
import {
  commongetrequest,
  commonpostrequest,
} from "../../../AllServices/services";
import { formatDate, getCurrentDate, indianFormat } from "../../../utils";
import LoadingIcon from "../../../base-components/LoadingIcon";
import CommonModal from "../../../components/Modal";
import LoadingButtonCommon from "../../../components/LoadingButton";

const initialdata = {
  file: "",
  airwaybilno: "",
  void_by: "",
  reason: "",
  voided_date: getCurrentDate(),
  booking_amount: "",
  refund_amount: "",
};

const AwbTable = (props: any) => {
  const {
    arr,
    handleRefresh,
    pdata,
    page,
    isCashbooking,
    editId,
    setEditId,
    handleReset,
  } = props;
  const [voidloading, setVoidloading] = useState<boolean>(false);
  const { showAlert } = useAlert();
  const [initialdatatopost, setInitialdatatopost] = useState(initialdata);
  const [forwhat, setForwhat] = useState<any>(1);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [postisLoading, setPostisLoading] = useState<boolean>(false);
  const [getData, setGetData] = useState<boolean>(false);
  const [getData2, setGetData2] = useState<boolean>(false);
  const [refundData, setRefundData] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [checkVoidCaseLoading, setCheckVoidCaseLoading] = useState<any>({
    index: null,
    status: false,
  });
  const [buttonDisplay, setButtonDisplay] = useState<any>();
  const [AWBDisplay, setAWBDisplay] = useState<any>();
  const [pickupId, setPickupId] = useState<any>();
  const [voidBy, setVoidBy] = useState("");
  const [reason, setReason] = useState("");
  const uploadedFile = useRef<HTMLInputElement | null>(null);
  const [uploadedFileData, setUploadedFileData] = useState(null);
  const [error, setError] = useState<any>({});
  const [chargesList, setChargesList] = useState<any>([]);
  const [voidechargeList, setVoidChargeList] = useState<any>([]);
  const [chargesName, setChargesName] = useState<any>([]);
  const [selectedAirwaybillNo, setSelectedAirwaybillNo] = useState<any>();
  const [selectedChargeIds, setSelectedChargeIds] = useState<number[]>([]);
  const [seedoc, setSeeDoc] = useState<boolean>(false);
  const [showVoidTypeModal, setShowVoidTypeModal] = useState(false);
  const [pendingVoidItem, setPendingVoidItem] = useState<any>(null);
  const [pendingVoidIndex, setPendingVoidIndex] = useState<any>(null);
  const [awbVoidModalOpen, setAwbVoidModalOpen] = useState<boolean>(false);
  const [awbVoidSelectedItem, setAwbVoidSelectedItem] = useState<any>(null);
  const [awbVoidRemarks, setAwbVoidRemarks] = useState<string>("");
  const [awbVoidRemarksError, setAwbVoidRemarksError] = useState<string>("");
  const [awbVoidSubmitLoading, setAwbVoidSubmitLoading] = useState<boolean>(false);

  const openAwbVoidModal = (item: any) => {
    setAwbVoidSelectedItem(item);
    setAwbVoidRemarks("");
    setAwbVoidRemarksError("");
    setAwbVoidModalOpen(true);
  };

  const closeAwbVoidModal = () => {
    setAwbVoidModalOpen(false);
    setAwbVoidSelectedItem(null);
    setAwbVoidRemarks("");
    setAwbVoidRemarksError("");
  };

  const handleAwbVoidSubmit = async () => {
    if (!awbVoidRemarks.trim()) {
      setAwbVoidRemarksError("Remarks is required");
      return;
    }
    setAwbVoidSubmitLoading(true);
    try {
      const response: any = await commonpostrequest(
        "booking/awb-mail-void/request",
        {
          remarks: awbVoidRemarks,
          pickup_id: awbVoidSelectedItem?.pickup_id,
        },
      );
      
      if (response?.status == 200) {
        showAlert(response?.data?.message || "AWB voided successfully!", "success");
        closeAwbVoidModal();
        handleRefresh(1);
      } else if (response?.status == 203) {
        showAlert(response?.data?.message, "warning");
      } else if (response?.response?.status == 400) {
        showAlert(response?.response?.data?.message, "error");
      } else if (response?.response?.status == 406) {
        showAlert(
          response?.response?.data?.errors[0]?.msg ||
            response?.response?.data?.errors[0]?.message ||
            "Invalid request",
          "error",
        );
      } else if (response?.response?.status == 500) {
        showAlert("Internal Error is Going on..", "error");
      } else if (response?.response?.status == 502) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert("Something went wrong..", "error");
      }
    } catch (err: any) {
      showAlert(err?.message);
    } finally {
      setAwbVoidSubmitLoading(false);
    }
  };
  const handleCheckboxChange = (charge_id: number, isChecked: boolean) => {
    if (isChecked) {
      setSelectedChargeIds((prev) => [...prev, charge_id]);
    } else {
      setSelectedChargeIds((prev) => prev.filter((id) => id !== charge_id));
    }
  };

  const showChargesList = async (
    item: any,
    isvoidcharges?: any,
    uniqueidsarray?: any,
    isVoid?: any,
  ) => {
    setSelectedAirwaybillNo(item.airwaybilno);
    const res = await commongetrequest(
      `booking/booking-buy-sell/${item.pickup_id}${isVoid ? `?is_void=${isVoid}` : ""}`,
    );
    setChargesList(res?.data?.selling || []);
    if (isvoidcharges) {
      const data = res?.data?.selling || [];
      const voidchargeslist = data?.filter((item2: any) =>
        uniqueidsarray?.includes(Number(item2?.charge_id)),
      );
      //  console.log(voidchargeslist, "void charges list",data,uniqueidsarray,"check");
      setVoidChargeList(voidchargeslist);
    }
  };

  const findChargesName = async () => {
    const res = await commongetrequest("admin/charges");
    setChargesName(res?.data?.data);
  };
  const truncateDecimal = (num: number, decimals = 2) => {
    const factor = Math.pow(10, decimals);
    return num >= 0
      ? Math.floor(num * factor) / factor
      : Math.ceil(num * factor) / factor;
  };
  const handleSubmit = async (item: any) => {
    const { reason, void_by, refund_amount } = initialdatatopost;
    const chargeIdsString = `(${selectedChargeIds.join(",")})`;
    const newData = {
      ...initialdatatopost,
      charge_ids: chargeIdsString,
      total_amount: item.total_amount,
    };

    if (forwhat != 2) {
      if (
        (getData && reason && void_by && refund_amount) ||
        (!getData && reason && void_by) ||
        (!isCashbooking && reason && void_by)
      ) {
        setVoidloading(true);
        try {
          const response: any = isCashbooking
            ? await commonpostrequest(
                "booking/cash_booking_cancel_request_approval",
                {
                  ...newData,
                  airwaybill_no: initialdatatopost?.airwaybilno,
                },
              )
            : await commonpostrequest("book/get_airwaybil_void", {
                void_data: newData,
              });

          if (isCashbooking) {
            if (response?.status == 200) {
              setPostisLoading(false);
              showAlert("Booking cancelled successfully!");
              setOpenModal(false);
              handleRefresh(1);
            } else if (response?.status == 203) {
              showAlert(response?.data.message, "warning");
            } else if (response?.status == 400) {
              showAlert(response?.response?.data?.message, "error");
            } else {
              showAlert("Something went wrong..", "error");
            }
          }
          if (getData) {
            setVoidloading(true);
            const response = await commonpostrequest("booking/refund-booking", {
              pickup_id: refundData?.pickup_id,
              franchisee_id: refundData?.pickup_franchisee_id,
              status: 0,
              booking_amount: initialdatatopost?.booking_amount,
              refund_amount: initialdatatopost?.refund_amount,
            });

            if (response?.status == 200) {
              setPostisLoading(false);
              showAlert("Refund created successfully");
              setOpenModal(false);
              handleRefresh(1);
            } else if (response?.status == 203) {
              showAlert(response?.data.message, "warning");
            } else if (response?.status == 400) {
              showAlert(response?.response?.data?.message, "error");
            } else if (response?.status == 406) {
              showAlert(response?.data?.message, "error");
            } else if (response?.response?.status == 500) {
              showAlert("Internal Error is Going on..", "error");
            } else if (response?.response?.status == 502) {
              showAlert("Bad GateWay", "error");
            } else {
              showAlert("Something went wrong..", "error");
            }
          } else if (response?.status == 200) {
            showAlert("Booking voided successfully!");
            setOpenModal(false);
            handleRefresh(1);
          } else if (response?.status == 406) {
            showAlert(
              response?.response?.data?.errors[0]?.message ||
                "Something went wrong!! , please try after some time",
              "error",
            );
          } else if (response?.status == 203) {
            showAlert(response?.data?.message, "warning");
          } else if (response?.status == 400) {
            showAlert(response?.response?.data?.message, "error");
          } else if (response?.response?.status == 500) {
            showAlert("Internal Error is Going on..", "error");
          } else if (response?.response?.status == 502) {
            showAlert("Bad GateWay", "error");
          } else {
            showAlert("Something went wrong..", "error");
          }
        } catch (err: any) {
          showAlert(err?.message);
        } finally {
          setVoidloading(false);
        }
      } else {
        if (!isCashbooking) {
          if (!void_by) {
            showAlert("please provide void by", "warning");
          }
          if (!reason) {
            showAlert("please provide reason", "warning");
          }
        } else {
          if (!void_by) {
            showAlert("please provide void by", "warning");
          }
          if (!reason) {
            showAlert("please provide reason", "warning");
          }
          if (!refund_amount) {
            showAlert("please provide Refund Amount", "warning");
          }
        }
      }
    } else {
      let newformdata = new FormData();
      if (isCashbooking) {
        newformdata.append("pickup_id", refundData?.pickup_id);
        newformdata.append("franchisee_id", refundData?.pickup_franchisee_id);
        newformdata.append("status", "0");
        newformdata.append("booking_amount", initialdatatopost?.booking_amount);
        newformdata.append("refund_amount", initialdatatopost?.refund_amount);
        newformdata.append("file", initialdatatopost?.file);
        newformdata.append("airwaybill_no", initialdatatopost?.airwaybilno);
      }

      try {
        setVoidloading(true);
        const response = await commonpostrequest(
          "booking/refund-booking",
          newformdata,
        );
        if (response?.status == 200) {
          setPostisLoading(false);
          showAlert("Refund created successfully");
          setOpenModal(false);
          handleRefresh(1);
        } else if (response?.status == 203) {
          showAlert(response?.data.message, "warning");
        } else if (response?.status == 400) {
          showAlert(
            response?.response?.data?.message ||
              "Refund already initiated for this airwaybilno",
            "error",
          );
        } else if (response?.status == 204) {
          showAlert("No Data Found!", "warning");
        } else if (response?.status == 406) {
          showAlert(response?.data?.message || "Invalid request", "error");
        } else if (response?.data?.status == 500) {
          showAlert("Internal Server Error", "error");
        } else if (response?.data?.status == 502) {
          showAlert("Bad Gateway", "error");
        } else {
          showAlert("Something went wrong..", "error");
        }
      } catch (err: any) {
        showAlert(err?.message);
      } finally {
        setVoidloading(false);
      }
    }
  };
  useEffect(() => {
    handleCancel();
  }, [isCashbooking]);

  const handleCancel = () => {
    setOpenModal(false);
    setInitialdatatopost(initialdata);
    setForwhat(1);
    setSelectedChargeIds([]);
    setSeeDoc(false);
  };

  const handleCashBookingVoid = () => {
    const item = pendingVoidItem;
    setInitialdatatopost((pre: any) => ({
      ...pre,
      airwaybilno: item?.airwaybilno,
      booking_amount: item?.booking_amount,
      refund_amount: item?.available_refund_amount,
    }));
    setGetData2(true);
    setForwhat(1);
    setGetData(false);
    setRefundData(item);
    showChargesList(item);
    setOpenModal(true);
    setShowVoidTypeModal(false);
  };

  const handleNormalVoid = () => {
    checkVoidCase(pendingVoidItem, pendingVoidIndex);
    setShowVoidTypeModal(false);
  };

  const checkVoidCase = async (item: any, index: any) => {
    try {
      setCheckVoidCaseLoading({ index: index, status: true });
      const payload = {
        pickup_id: item?.pickup_id,
      };
      const response: any = await commonpostrequest(
        `booking/check-void-case`,
        payload,
      );
      if (response?.status == 200) {
        const data = response?.data?.is_direct || 0;

        setAWBDisplay(item?.airwaybilno);
        setPickupId(item?.pickup_id);

        setOpen(true);
        setButtonDisplay(response?.data?.is_direct);

        setInitialdatatopost((pre: any) => ({
          ...pre,
          airwaybilno: item?.airwaybilno,
        }));
        setEditId(item?.airwaybilno);
      } else if (response?.status == 203) {
        showAlert(response?.data.message, "warning");
      } else if (response?.status == 400) {
        showAlert(response?.response?.data?.message, "error");
      } else {
        showAlert(
          response?.response?.data?.errors?.[0]?.msg || "Something went wrong",
          "error",
        );
      }
    } catch (error: any) {
      console.error(error);
      showAlert(error?.message || "API error", "error");
    } finally {
      setCheckVoidCaseLoading({ index: null, status: false });
    }
  };

  useEffect(() => {
    findChargesName();
  }, []);


  // Modal title
  const ModalTitle = (
    <>
      {getData2 == true&&!seedoc ? (
        <h2 className="mr-auto text-base font-medium">
          Would you like to initiate a refund for this cash booking as well?
        </h2>
      ) : (
        <h2 className="mr-auto text-base font-medium">
          {seedoc ? "Documents" : "Initiate Refund"} - {refundData?.airwaybilno}
        </h2>
      )}
    </>
  );
  const getFileName = (url: string) => {
    if (!url) return "";

    return decodeURIComponent(url.split("/").pop()?.split("?")[0] || "");
  };
  // Modal description
  const ModalDescription = (
    <>
      {getData2 == true&&!seedoc && (
        <>
          <div
            className={`${chargesList?.length >= 6 ? "overflow-auto h-[64vh]" : ""} col-span-6 `}
          >
            <div className="grid grid-cols-6 gap-2">
              <div className="col-span-2">
                <FormLabel>Request placed by</FormLabel>
                <span className="text-red-400">*</span>
                <FormInput
                  onChange={(e: any) => {
                    setInitialdatatopost((pre: any) => ({
                      ...pre,
                      void_by: e.target.value,
                    }));
                  }}
                />
              </div>
              <div className="col-span-2">
                <FormLabel>Date</FormLabel>
                <FormInput
                  type="date"
                  disabled
                  defaultValue={getCurrentDate()}
                />
              </div>
              <div className="col-span-2">
                <FormLabel>Reason</FormLabel>
                <span className="text-red-400">*</span>
                <FormInput
                  onChange={(e: any) => {
                    setInitialdatatopost((pre: any) => ({
                      ...pre,
                      reason: e.target.value,
                    }));
                  }}
                />
              </div>
              {chargesList?.length >= 1 ? (
                <div className="col-span-6 mt-4">
                  <Table>
                    {/* Table headers */}
                    <Table.Thead>
                      <Table.Tr>
                        <Table.Th className="px-2 py-2 text-center">
                          SELECT
                        </Table.Th>
                        <Table.Th className="px-1 py-2 text-left">
                          CHARGES
                        </Table.Th>
                        <Table.Th className="px-1 py-1 text-right">
                          RATE
                        </Table.Th>
                        <Table.Th className="px-1 py-1 text-right">
                          IGST (Rs.)
                        </Table.Th>
                        <Table.Th className="px-1 py-1 text-right">
                          CGST (Rs.)
                        </Table.Th>
                        <Table.Th className="px-1 py-1 text-right">
                          SGST (Rs.)
                        </Table.Th>
                        <Table.Th className="px-1 py-1 text-right">
                          TOTAL AMOUNT (Rs.)
                        </Table.Th>
                      </Table.Tr>
                    </Table.Thead>

                    {/* Table body */}
                    <Table.Tbody>
                      {chargesList.map((item: any, index: number) => {
                        const showChargesName = chargesName.find(
                          (item2: any) =>
                            item2?.ref_sell_id === item?.charge_id,
                        )?.charge_name;
                        const isChecked = selectedChargeIds.some(
                          (id) => id === item.charge_id,
                        );

                        return (
                          <Table.Tr key={index}>
                            <Table.Td className="px-1 py-1 text-center">
                              <FormCheck className="justify-center">
                                <FormCheck.Input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) =>
                                    handleCheckboxChange(
                                      item.charge_id,
                                      e.target.checked,
                                    )
                                  }
                                />
                              </FormCheck>
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-left">
                              {showChargesName || "N.A"}
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-right">
                              {indianFormat(Number(item?.rate))}
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-right">
                              {indianFormat(Number(item?.igst_amount))}
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-right">
                              {indianFormat(Number(item?.cgst_amount))}
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-right">
                              {indianFormat(Number(item?.sgst_amount))}
                            </Table.Td>
                            <Table.Td className="px-1 py-1 text-right">
                              {indianFormat(Number(item?.total_amount))}
                            </Table.Td>
                          </Table.Tr>
                        );
                      })}
                    </Table.Tbody>
                  </Table>
                </div>
              ) : (
                ""
              )}
            </div>
          </div>
        </>
      )}

      {getData == true&&!seedoc && (
        <>
          <div className="col-span-6">
            <div className="grid grid-cols-6 gap-2">
              <div className="col-span-3">
                <FormLabel>Booking Amount</FormLabel>
                <FormInput
                  type="text"
                  value={Number(initialdatatopost.booking_amount).toFixed(2)}
                  readOnly
                />
              </div>
              <div className="col-span-3">
                <FormLabel>Available Amt. To Refund </FormLabel>
                <FormInput
                  type="text"
                  value={truncateDecimal(
                    Number(refundData?.available_refund_amount),
                    2,
                  )}
                  readOnly
                />
              </div>
              {/* <div className="col-span-2">
                <FormLabel>Refund Amount</FormLabel>
                <span className="text-red-400">*</span>
                <FormInput
                  type="number"
                  min="0"
                  value={initialdatatopost?.refund_amount}
                  onChange={(e: any) => {
                    setInitialdatatopost((pre: any) => ({
                      ...pre,
                      refund_amount: e.target.value
                        .replace(/[^0-9.]/g, "")
                        .replace(/(\.\d{2})\d+/g, "$1"),
                    }));
                  }}
                  onKeyDown={(e) => {
                    if (["e", "E"].includes(e.key)) {
                      e.preventDefault();
                    }
                  }}
                  onBlur={(e: any) => {
                    const maxRefund = truncateDecimal(
                      Number(
                        Number(refundData?.booking_amount || 0) -
                          Number(refundData?.total_amount || 0) -
                          Number(refundData?.refund_amount || 0),
                      ),
                      2,
                    );
                    if (Number(e.target.value) > maxRefund) {
                      showAlert(
                        `Refund amount can't be greater than ₹ ${maxRefund}`,
                        "warning",
                      );
                      setInitialdatatopost((pre: any) => ({
                        ...pre,
                        refund_amount: "",
                      }));
                      return;
                    }
                  }}
                />
              </div> */}
            </div>
          </div>
          <div className="col-span-6">
            <div className="grid grid-cols-1 gap-2">
              <div className="cols-span-1">
                <FormLabel>
                  DOCUMENT<span className="text-red-400">*</span>
                </FormLabel>
                <FormInput
                  type="file"
                  placeholder="Document"
                  onChange={(e: any) => {
                    setInitialdatatopost((pre: any) => ({
                      ...pre,
                      file: e.target.files[0],
                    }));
                  }}
                />
              </div>
            </div>
          </div>
          <div className="col-span-6 mt-2">
            {" "}
            <p className="font-bold text-md text-center ">Voided Charges</p>
          </div>
          {voidechargeList?.length >= 1 ? (
            <div className="col-span-6 ">
              <Table>
                {/* Table headers */}
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th className="px-1 py-1 text-right">
                      Sr. No.
                    </Table.Th>
                    <Table.Th className="px-1 py-2 text-left">CHARGES</Table.Th>
                    <Table.Th className="px-1 py-1 text-right">RATE</Table.Th>
                    <Table.Th className="px-1 py-1 text-right">
                      IGST (Rs.)
                    </Table.Th>
                    <Table.Th className="px-1 py-1 text-right">
                      CGST (Rs.)
                    </Table.Th>
                    <Table.Th className="px-1 py-1 text-right">
                      SGST (Rs.)
                    </Table.Th>
                    <Table.Th className="px-1 py-1 text-right">
                      TOTAL AMOUNT (Rs.)
                    </Table.Th>
                  </Table.Tr>
                </Table.Thead>

                {/* Table body */}
                <Table.Tbody>
                  {voidechargeList?.map((item: any, index: number) => {
                    return (
                      <Table.Tr key={index}>
                        <Table.Td className="px-1 py-1 text-right">
                          {index + 1}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-left">
                          {chargesName?.find(
                            (item2: any) =>
                              item2?.ref_sell_id === item?.charge_id,
                          )?.charge_name || "N.A"}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-right">
                          {indianFormat(Number(item?.rate))}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-right">
                          {indianFormat(Number(item?.igst_amount))}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-right">
                          {indianFormat(Number(item?.cgst_amount))}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-right">
                          {indianFormat(Number(item?.sgst_amount))}
                        </Table.Td>
                        <Table.Td className="px-1 py-1 text-right">
                          {indianFormat(Number(item?.total_amount))}
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </div>
          ) : (
            ""
          )}
        </>
      )}
      {seedoc && (
        <div className="col-span-6 gap-4">
          <div className="grid grid-cols-5 gap-2">
            {refundData?.is_docment?.length >= 1 ? (
              refundData?.is_docment?.map((item2: any, index: number) => {
                const fileUrl = item2;
                const isDownloadFile =
                  fileUrl?.endsWith(".csv") ||
                  fileUrl?.endsWith(".xlsx") ||
                  fileUrl?.endsWith(".zip") ||
                  fileUrl?.endsWith(".xls");

                return (
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    {...(isDownloadFile ? { download: true } : {})}
                    key={index}
                  >
                    <Button className="p-2 bg-mustard text-white w-full">
                      {getFileName(item2) || "N.A"}
                    </Button>
                  </a>
                );
              })
            ) : (
              <div className="w-full col-span-5 flex justify-center items-center">
                <p className="text-center">Oops... NO Attatcments</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );

  // Modal Footer
  const ModalFooter = (
    <>
      {postisLoading && !seedoc ? (
        <Button variant="mustard" className=" bg-mustard p-2 ml-2 w-[100px]">
          Processing{" "}
          <LoadingIcon
            icon="three-dots"
            color="white"
            className="w-5 h-5 ml-2 stroke-2.5 text-white"
          />
        </Button>
      ) : (
        !seedoc && (
          <Button
            variant="mustard"
            disabled={
              forwhat == 1
                ? !initialdatatopost.void_by ||
                  !initialdatatopost.reason ||
                  (getData && !Number(initialdatatopost.refund_amount)) ||
                  (getData && !initialdatatopost.file)
                : !Number(initialdatatopost.refund_amount) ||
                  !initialdatatopost.file
            }
            onClick={() => {
              handleSubmit(
                arr.find(
                  (val: any) => val.airwaybilno == selectedAirwaybillNo,
                ),
              );
            }}
            className="ml-2  bg-mustard p-2 w-[100px]"
          >
            {voidloading ? (
              <LoadingButtonCommon text="Processing" />
            ) : (
              "Confirm"
            )}
          </Button>
        )
      )}

      <Button
        type="button"
        onClick={() => {
          handleCancel();
        }}
        className="w-20 text-white mr-1  bg-gray-500 p-2"
      >
        Cancel
      </Button>
    </>
  );
  const formData = new FormData();
  formData.append("pickup_id", pickupId);
  formData.append("void_by", voidBy);
  formData.append("reason", reason);
  if (uploadedFileData) {
    formData.append("attechment", uploadedFileData);
  }

  const airwayBilNoVoid = async (formData: any) => {
    try {
      setVoidloading(true);
      const response: any = await commonpostrequest(
        "booking/airwaybilno-void",
        formData,
      );
      if (response?.status == 200) {
        setOpen(false);
        showAlert(response?.data?.message, "success");
        handleRefresh(1);
        setReason("");
        setVoidBy("");
        setError(null);
        setUploadedFileData(null);
      } else if (response?.status == 406) {
        const errorMsg = response?.response?.data?.errors?.reduce(
          (acc: any, curr: any) => {
            return {
              ...acc,
              [curr?.path]: curr?.msg || curr?.message,
            };
          },
          {},
        );
        setError(errorMsg);
      } else if (response?.status == 203) {
        showAlert(response?.data?.message, "warning");
      } else if (response?.status == 400) {
        showAlert(response?.response?.data?.message, "error");
      } else if (response?.response?.status == 500) {
        showAlert("Internal Error is Going on..", "error");
      } else if (response?.response?.status == 502) {
        showAlert("Bad GateWay", "error");
      } else {
        showAlert(
          response?.response?.data?.error ||
            response?.response?.data?.message ||
            "Something went wrong..",
          "error",
        );
      }
    } catch (error: any) {
      console.error("Error during API call:", error);
      showAlert(error?.message || "Something went wrong..", "error");
    } finally {
      setVoidloading(false);
    }
  };

  const handleInputChange = (e: any) => {
    setVoidBy(e.target.value);
    setError((prev: any) => ({ ...prev, void_by: "" }));
  };

  const handleTextareaChange = (e: any) => {
    setReason(e.target.value);
    setError((prev: any) => ({ ...prev, reason: "" }));
  };

  const handleFileChange = (event: any) => {
    setError((prev: any) => ({ ...prev, attechment: "" }));
    const file = event.target.files[0];
    if (file) {
      setUploadedFileData(file);
    } else {
      if (uploadedFile.current) {
        uploadedFile.current.value = "";
      }
      setUploadedFileData(null);
    }
  };

  const ModalTitle2 = (
    <h2 className="mr-auto text-base font-medium">Void Airwaybill</h2>
  );

  const Modaldescription2 = (
    <>
      <div className="col-span-6">
        <div>
          <FormLabel htmlFor="modal-form-4">AIRWAY BILL:</FormLabel>
          <FormInput type="text" value={AWBDisplay} readOnly />
          <span className="text-red-400">{error?.pickup_id}</span>
        </div>
        <div className="mt-2">
          <FormLabel htmlFor="modal-form-4">VOID BY:</FormLabel>
          <span className="text-red-400">*</span>
          <FormInput
            type="text"
            placeholder="Request Raised By"
            onChange={handleInputChange}
          />
          <span className="text-red-400">{error?.void_by}</span>
        </div>
        <div className="mt-2 input-form">
          <FormLabel
            htmlFor="validation-form-6"
            className="flex flex-col w-full sm:flex-row"
          >
            REASON:
            <span className="text-red-400">*</span>
          </FormLabel>
          <FormTextarea
            id="validation-form-6"
            name="reason"
            placeholder="Type your Reason..."
            value={reason}
            onChange={handleTextareaChange}
          ></FormTextarea>
          <span className="text-red-400">{error?.reason}</span>
        </div>
        <div className="mt-2">
          <FormLabel htmlFor="modal-form-4">ATTACHMENT:</FormLabel>
          <div>
            <input
              type="file"
              className="block w-full text-sm text-gray-700 border border-gray-300 rounded p-2"
              onChange={handleFileChange}
              ref={uploadedFile}
            />
            <div>
              <span className="text-red-400">{error?.attechment}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  const Modalfooter2 = (
    <>
      <Button
        type="button"
        variant="outline-secondary"
        onClick={() => {
          setOpen(false);
          setReason("");
          setVoidBy("");
          setError(null);
          setUploadedFileData(null);
        }}
        className="w-20 p-2 ml-2"
      >
        Cancel
      </Button>

      <Button
        variant="mustard"
        type="button"
        className="w-21 p-2 ml-2 whitespace-nowrap"
        onClick={() => airwayBilNoVoid(formData)}
      >
        {voidloading ? (
          <LoadingIcon icon="puff" color="white" className="w-4 h-4 ml-2" />
        ) : buttonDisplay === 1 ? (
          "Direct Void"
        ) : (
          "Void Request"
        )}
      </Button>
    </>
  );

  // adding this comment for merge again
  const columns = [
    { field: "airwaybilno", headerName: "AIRWAYBILL NO.", text: "text-left" },
    { field: "booking_date", headerName: "Booking DATE", text: "text-center" },
    { field: "booking_type", headerName: "BOOKING TYPE", text: "text-center" },
    { field: "awb_void", headerName: "AWB VOID", text: "text-center" },
  ];

  const rows = arr?.map((item: any, index: number) => {
    const isRowRed =
      item?.cash_booking_status == 3 ||
      (item?.cash_booking == 0 &&
        item?.voided_date &&
        item?.cash_booking_status == 0) ||
      item?.ui_row_red;

    const isRefundPathOpen =
      !!item?.void_by &&
      !!Number(item?.total_amount) &&
      item?.cash_booking_status != 3 &&
      !(
        item?.cash_booking == 0 &&
        item?.voided_date &&
        item?.cash_booking_status == 0
      );

    const awbVoidCell = (
      <Button
        variant="danger"
        className="cursor-pointer text-[12px] px-3 py-1 text-white whitespace-nowrap"
        onClick={() => openAwbVoidModal(item)}
        disabled={isRowRed && !isRefundPathOpen}
      >
        {isRowRed ? "Voided" : "VOID"}
      </Button>
    );

    return {
      airwaybilno: item?.airwaybilno,
      booking_date: item?.booking_date
        ? formatDate(item?.booking_date)
        : "N.A",
      booking_type:
        item?.cash_booking === 0
          ? "Customer Booking"
          : item?.cash_booking === 1
            ? "Cash Booking"
            : "N.A",
      awb_void: awbVoidCell,
      _rowClassName: isRowRed ? "!bg-red-300" : "",
    };
  });

  return (
    <>
      <div className=" w-full  m-auto">
        {/* BEGIN: Data List */}
        <div className=" overflow-auto intro-y ">
          <CommonTable
            columns={columns}
            row={rows}
            page={page}
            limit={20}
            getRowClassName={(item: any) => item?._rowClassName}
            striped={false}
          />
        </div>
      </div>
      {openModal && (
        <CommonModal 
          open={openModal}
          setOpen={setOpenModal}
          title={ModalTitle}
          description={ModalDescription}
          footer={ModalFooter}
          size={"xl"}
        />
      )}

      {open && (
        <CommonModal
          open={open}
          setOpen={setOpen}
          title={ModalTitle2}
          description={Modaldescription2}
          footer={Modalfooter2}
          size="xl"
        />
      )}

      {showVoidTypeModal && (
        <CommonModal
          open={showVoidTypeModal}
          setOpen={setShowVoidTypeModal}
          title={
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-semibold text-gray-800">
                Select Void Type
              </h2>
              <p className="text-xs text-gray-400 font-normal">
                AWB:{" "}
                <span className="font-semibold text-primary">
                  {pendingVoidItem?.airwaybilno}
                </span>
              </p>
            </div>
          }
          description={
            <>
              <div className="col-span-6 mb-1">
               {pendingVoidItem?.cash_booking==0&&!pendingVoidItem?.voided_charge_ids?  <p className="text-sm text-center text-gray-500">
                  How would you like to process this void?
                </p>:""}
              </div>
              <div
                className={`${(!pendingVoidItem?.voided_charge_ids?.length&&!pendingVoidItem?.voided_charge_ids)&&pendingVoidItem?.cash_booking!=1?`col-span-3`:`col-span-6`} border-2 border-yellow-400 rounded-xl p-4 cursor-pointer hover:bg-yellow-50 transition-all group`}
                onClick={handleCashBookingVoid}
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center group-hover:bg-yellow-200 transition-all">
                    <span className="text-yellow-600 text-lg font-bold">₹</span>
                  </div>
                  <p className="font-semibold text-gray-800 text-sm">
                     Refund
                  </p>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Void and initiate refund
                  </p>
                </div>
              </div>
           {(!pendingVoidItem?.voided_charge_ids?.length||!pendingVoidItem?.voided_charge_ids)&&pendingVoidItem?.cash_booking!=1?
            <div
                className="col-span-3 border-2 border-blue-400 rounded-xl p-4 cursor-pointer hover:bg-blue-50 transition-all group"
                onClick={handleNormalVoid}
              >
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-all">
                    <span className="text-blue-600 text-lg font-bold">✕</span>
                  </div>
                  <p className="font-semibold text-gray-800 text-sm">
                   Void
                  </p>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Standard void process 
                  </p>
                </div>
              </div>:""}
              <div className="col-span-6 flex justify-center mt-1">
                <button
                  className="text-xs text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
                  onClick={() => setShowVoidTypeModal(false)}
                >
                  Cancel
                </button>
              </div>
            </>
          }
          footer={<></>}
          size="md"
        />
      )}

      {awbVoidModalOpen && (
        <CommonModal
          open={awbVoidModalOpen}
          setOpen={setAwbVoidModalOpen}
          size="md"
          title={<h2 className="mr-auto text-base font-medium">AWB Void</h2>}
          description={
            <div className="col-span-6">
              <FormLabel>
                AIRWAY BILL: <span>{awbVoidSelectedItem?.airwaybilno}</span>
              </FormLabel>
              <div className="mt-2">
                <FormLabel>
                  REMARKS:<span className="text-red-500">*</span>
                </FormLabel>
                <FormTextarea
                  placeholder="Enter remarks..."
                  value={awbVoidRemarks}
                  onChange={(e: any) => {
                    setAwbVoidRemarks(e.target.value);
                    setAwbVoidRemarksError("");
                  }}
                />
                {awbVoidRemarksError && (
                  <p className="text-red-500 text-xs mt-1">
                    {awbVoidRemarksError}
                  </p>
                )}
              </div>
            </div>
          }
          footer={
            <div className="flex justify-end items-center w-full gap-3">
              <Button
                variant="secondary"
                className="p-2"
                onClick={closeAwbVoidModal}
              >
                Cancel
              </Button>
              <Button
                variant="mustard"
                className="p-2 text-white"
                disabled={awbVoidSubmitLoading}
                onClick={handleAwbVoidSubmit}
              >
                {awbVoidSubmitLoading ? (
                  <LoadingButtonCommon text="Processing" />
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          }
        />
      )}
    </>
  );
};

export default AwbTable;

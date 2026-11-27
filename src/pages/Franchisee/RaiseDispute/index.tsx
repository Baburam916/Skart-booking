import React, { useState, useEffect } from "react";
import Button from "../../../base-components/Button";
import { Download, PlusCircle, RefreshCcw, Search } from "lucide-react";
import {
  FormInput,
  FormLabel,
  FormSelect,
  FormTextarea,
} from "../../../base-components/Form";
import Table from "../../../base-components/Table";
import { Link } from "react-router-dom";
import { commongetrequest } from "../../../AllServices/services";
import { useAlert } from "../../../ContextProvider/AlertContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { FileText } from "lucide-react";
import CommonModal from "../../../components/CommonModal";
import { createDispute } from "../../../AllServices/config.service";
import CommonPagination from "../Pagination";
import { convertJSONtoCSV, indianFormat } from "../../../utils";

const intfranchiseedata = {
  franchisee_id: "",
  franchisee_name: "",
};

const initialerrdata = {};

function main() {
  const { showAlert } = useAlert();
  const [openModal, setOpenModal] = useState(false);
  const [selectedfranchisedata, setSelectedfranchisedata] =
    useState<any>(intfranchiseedata);
  const [spotData, setSpotData] = useState(intfranchiseedata);
  const [shipmentType, setShipmentType] = useState("");
  const [priorityType, setPriorityType] = useState("");
  const [statusType, setStatusType] = useState("");
  const [invoiceNo, setInvoiceNo] = useState("");
  // const [awbNo, setAwbNo] = useState("");
  const [inputDescription, setInputDescription] = useState("");
  const [disputeRaisedForLookup, setDisputeRaisedForLookup] = useState([]);
  const [disputeStatus, setDisputeStatus] = useState([]);
  const [disputePriority, setDisputePriority] = useState([]);
  const [filedata, setFiledata] = useState<any>("");
  const [isError, setIsError] = useState<any>(initialerrdata);
  const [startMonth, setStartMonth] = useState("");
  const [endMonth, setEndMonth] = useState("");
  const [ticketNo, setTicketNo] = useState("");
  const [loading, setLoading] = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [getDisputeall, setGetDisputeAll] = useState<any[]>([]);
  const [responseList, setResponseList] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);
  const [downloadisLoading, setDownloadisLoading] = useState(false);
  // const [selectedRaisedFor, setSelectedRaisedFor] = useState("");
  const [disputeRaise, setDisputeRaise] = useState([]);
  const [disputeAmount, setDisputeAmount] = useState<any>("");
  const [selectCategory, setSelectCategory] = useState("");
  const [disputeCategory, setDisputeCategory] = useState([]);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [downloadData, setDownloadData] = useState<any[]>([]);

  const disputeLooks = async () => {
    try {
      const res = await commongetrequest("booking/disputes/lookups");
      if (res?.status === 200 || res?.status === 204) {
        setDisputeRaisedForLookup(
          res?.data?.data?.dispute_raised_for_lookup || []
        );
        setDisputePriority(res?.data?.data?.dispute_priority_lookup);
        setDisputeStatus(res?.data?.data?.dispute_status_lookup);
        setDisputeRaise(res?.data?.data?.dispute_raised_for_lookup);
        setDisputeCategory(res?.data?.data?.dispute_category_lookup);
      }
    } catch (error) {
      console.error("Error fetching dispute lookups:", error);
    }
  };

  const getCategoryName = (id: number | string | null) => {
    if (!id) return "";
    const found = disputeCategory.find(
      (item: any) => Number(item.id) === Number(id)
    );
    return found?.name || "";
  };

  const postDispute = async () => {
    let errors: any = {};

    const type = String(shipmentType);
    // if (!type) {
    //   errors.shipmentType = "Please select Dispute Raised For.";
    // }
    if (!invoiceNo.trim()) {
      errors.invoiceNo = "Invoice No / AWB No is required.";
    }
    // if (type === "2" && !awbNo.trim()) {
    //   errors.awbNo = "Shipment AWB No is required.";
    // }
    if (!disputeAmount.trim()) {
      errors.disputeAmount = "Query Amount is required.";
    }
    if (!selectCategory) {
      errors.selectCategory = "Category is required.";
    }
    if (!inputDescription.trim()) {
      errors.description = "Description is required.";
    }

    if (Object.keys(errors).length > 0) {
      setIsError(errors);
      showAlert("Please fill all required fields.", "error");
      return;
    }

    const formData = new FormData();
    // formData.append("raised_for_type_id", shipmentType);
    // if (shipmentType === "1") {
    //   formData.append("unique_string", invoiceNo);
    // }
    // else if (shipmentType === "2") {
    //   formData.append("unique_string", awbNo);
    // }
    // formData.append("raised_for_type_id", "1");
    formData.append("unique_string", invoiceNo);
    formData.append("description", inputDescription);
    formData.append("attachment", filedata);
    formData.append("dispute_amount", disputeAmount);
    formData.append("category_id", selectCategory);

    try {
      setLoading(true);
      const res = await createDispute(formData);
      if (res?.status === 201) {
        setOpenModal(false);
        setShipmentType("");
        setInvoiceNo("");
        // setAwbNo("");
        setInputDescription("");
        setDisputeAmount("");
        setSelectCategory("");
        setFiledata("");
        setSpotData(intfranchiseedata);
        setIsError(initialerrdata);
        getDispute(page, limit);
        showAlert(res?.data?.message, "success");
      } else {
        showAlert(res?.response?.data?.message, "error");
      }
    } catch (error) {
      console.error("Error posting dispute:", error);
    } finally {
      setLoading(false);
    }
  };

  const getDispute = async (page: number, limit: number) => {
    try {
      setAllLoading(true);
      const res = await commongetrequest(
        `booking/disputes?page=${page}&limit=${limit}&ticket_no=${ticketNo}&from_date=${startMonth}&to_date=${endMonth}&priority_id=${priorityType}&status_id=${statusType}`
      );

      if (res?.status === 200 || res?.status === 204) {
        setGetDisputeAll(res?.data?.data?.data || []);
        setPage(res?.data?.data?.page || 1);
        setLimit(res?.data?.data?.limit || 10);
        setTotalPages(res?.data?.data?.totalPages || 0);
        setTotalRecords(res?.data?.data?.totalRecords || 0);
      }
    } catch (error) {
    } finally {
      setAllLoading(false);
    }
  };

  // console.log(priorityType, statusType, "type");

  useEffect(() => {
    setPage(1);
  }, [statusType, priorityType, ticketNo, startMonth, endMonth]);

  useEffect(() => {
    disputeLooks();
  }, []);

  // useEffect(() => {
  //   getDispute(page, limit);
  //   // handleSalesPerson();
  // }, [page, limit, statusType, priorityType, ticketNo, startMonth, endMonth]);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    getDispute(newPage, limit);
  };

  const getDownloadData = async () => {
    try {
      setDownloadisLoading(true);

      const res = await commongetrequest(
        `booking/disputes?ticket_no=${ticketNo}&from_date=${startMonth}&to_date=${endMonth}&priority_id=${priorityType}&status_id=${statusType}`
      );

      if (res?.status === 200 || res?.status === 204) {
        const list = res?.data?.data?.data || [];
        if (list.length === 0) {
          showAlert("No data available for download", "warning");
          return;
        }

        const mappedData = list.map((item: any) => ({
          franchisee_name: item?.franchisee_name || "",
          "invoice_no / AWB_no": item?.unique_string || "",
          query_amount: item?.dispute_amount || "",
          ticket_no: item?.ticket_no || "",
          raised_on: formatInputDate(item?.created_at || ""),
          category: getCategoryName(item?.category_id || ""),
          description: item?.description || "",
          status: item?.status || "",
          priority: item?.priority || "",
          attachment: item?.attachment || "",
          credit_note: item?.credit_note || "",
        }));

        // keep state only if you need it elsewhere
        setResponseList(mappedData);

        handledownload(mappedData);
      }
    } catch (error) {
      console.error("error in getDownloadData", error);
    } finally {
      setDownloadisLoading(false);
    }
  };

  const handledownload = (data: any[]) => {
    if (!data || data.length === 0) {
      showAlert("No data available for download", "warning");
      return;
    }

    convertJSONtoCSV(data, "raise_query");
  };

  // useEffect(() => {
  //   getDownloadData();
  // }, [statusType, priorityType, ticketNo, startMonth, endMonth]);

  useEffect(() => {
    getDispute(page, limit);
  }, [page, limit, resetTrigger]);

  const fun1 = (a?: any) => {
    setSpotData((pre: any) => ({
      ...pre,
      branch_id: a?.branch || "",
      hub_id: a?.hub || 0,
      franchisee_id: a?.franchisee_id || "",
    }));
  };

  const fun2 = () => {
    setSelectedfranchisedata(intfranchiseedata);
    setSpotData((pre: any) => ({
      ...pre,
      franchisee_id: "",
    }));
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files?.[0];

    if (!file) {
      showAlert("Please Select file To Upload");
      return;
    }
    setFiledata(file);

    // handleFileUpload(file, setUploadcsvdata, setCSVData);
  };

  // const handleReset = () => {
  //   setTicketNo("");
  //   setStartMonth("");
  //   setEndMonth("");
  //   setPriorityType("");
  //   setStatusType("");
  //   // setSelectedRaisedFor("");
  //   setPage(1);
  //   getDispute(1, limit);
  // };

  const handleReset = () => {
    setTicketNo("");
    setStartMonth("");
    setEndMonth("");
    setPriorityType("");
    setStatusType("");
    setPage(1);

    getDispute(1, limit);
    setResetTrigger((prev) => prev + 1);
  };

  // useEffect(() => {
  //   getDownloadData();
  // }, []);

  const handleSearch = () => {
    setPage(1);
    getDispute(1, limit);
  };

  const Description = (
    <div className="overflow-y-auto max-h-[400px] min-h-[250px] mx-[-20px]">
      <div>
        <div className="grid  grid-cols-12 gap-2 lg:gap-4 p-0 lg:p-3 rounded-md">
          {/* <div className="col-span-2">
            <FormLabel className="whitespace-nowrap">
              DISPUTE RAISED FOR:
              <span className="text-red-400">*</span>
            </FormLabel>
            <FormSelect
              value={shipmentType}
              onChange={(e) => {
                setShipmentType(e.target.value);
                setIsError((prev: any) => ({ ...prev, shipmentType: "" }));
              }}
            >
              <option value="">Select Shipment Type</option>
              {disputeRaisedForLookup.map((item: any) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </FormSelect>
            {isError?.shipmentType && (
              <span className="text-red-400">{isError.shipmentType}</span>
            )}
          </div> */}

          {/* {shipmentType === "1" && ( */}
          <div className="col-span-12 md:col-span-6">
            <FormLabel>
              INVOICE NO / AWB NO:
              <span className="text-red-400">*</span>
            </FormLabel>
            <FormInput
              type="text"
              value={invoiceNo}
              onChange={(e) => {
                setInvoiceNo(e.target.value);
                if (e.target.value.trim().length > 0) {
                  setIsError((prev: any) => ({ ...prev, invoiceNo: "" }));
                }
              }}
              placeholder="Enter Invoice No / AWB No..."
            />
            {isError?.invoiceNo && (
              <span className="text-red-400">{isError.invoiceNo}</span>
            )}
          </div>
          {/* )} */}

          {/* {shipmentType === "2" && (
            <div className="col-span-2">
              <FormLabel>
                SHIPMENT AWB NO:
                <span className="text-red-400">*</span>
              </FormLabel>
              <FormInput
                type="text"
                value={awbNo}
                onChange={(e) => {
                  setAwbNo(e.target.value);
                  if (e.target.value.trim().length > 0) {
                    setIsError((prev: any) => ({ ...prev, awbNo: "" }));
                  }
                }}
                placeholder="Enter Shipment AWB No..."
              />
              {isError?.awbNo && (
                <span className="text-red-400">{isError.awbNo}</span>
              )}
            </div>
          )} */}

          <div className="col-span-12 md:col-span-6">
            <FormLabel>Query Amount:</FormLabel>
            <span className="text-red-500">*</span>
            <FormInput
              type="text"
              value={disputeAmount}
              placeholder="Enter Amount..."
              onChange={(e) => {
                const value = e.target.value;
                if (/^[0-9]*\.?[0-9]*$/.test(value)) {
                  setDisputeAmount(value);
                  setIsError((prev: any) => ({ ...prev, disputeAmount: "" }));
                }
              }}
            />
            {isError?.disputeAmount && (
              <span className="text-red-400">{isError.disputeAmount}</span>
            )}
          </div>

          <div className="col-span-12 md:col-span-6">
            <FormLabel className="whitespace-nowrap">
              Select Category:
              <span className="text-red-400">*</span>
            </FormLabel>
            <FormSelect
              value={selectCategory}
              onChange={(e) => {
                setSelectCategory(e.target.value);
                setIsError((prev: any) => ({ ...prev, selectCategory: "" }));
              }}
            >
              <option value="">Select Category</option>
              {disputeCategory.map((item: any) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </FormSelect>
            {isError?.selectCategory && (
              <span className="text-red-400">{isError.selectCategory}</span>
            )}
          </div>

          <div className="col-span-12 md:col-span-6">
            <FormLabel className="block text-sm font-medium text-gray-700">
              ATTACHMENT:
            </FormLabel>
            <FormInput
              type="file"
              className="bg-white border-2 border-gray-700"
              // accept=".csv"
              onChange={handleFileChange}
            />
            {isError?.file ? (
              <span className="text-red-400">{isError?.file}</span>
            ) : (
              ""
            )}
          </div>
          <div className="col-span-12 md:col-span-12">
            <FormLabel>DESCRIPTION:</FormLabel>
            <span className="text-red-500">*</span>
            <FormTextarea
              name="text"
              placeholder="Enter Description..."
              value={inputDescription}
              onChange={(e) => {
                setInputDescription(e.target.value);
                if (e.target.value.trim().length > 0) {
                  setIsError((prev: any) => ({ ...prev, description: "" }));
                }
              }}
            ></FormTextarea>
            {isError?.description && (
              <span className="text-red-400">{isError.description}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
  const Footer = (
    <div className="flex justify-end space-x-2">
      <Button
        className="bg-red-400 text-white px-4 py-2 rounded-md "
        onClick={() => {
          setOpenModal(false);
          setShipmentType("");
          setInvoiceNo("");
          // setAwbNo("");
          setInputDescription("");
          setDisputeAmount("");
          setSelectCategory("");
          setFiledata("");
          setSpotData(intfranchiseedata);
          setIsError(initialerrdata);
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={postDispute}
        className="bg-mustard text-white px-4 py-2 rounded-md "
        disabled={loading}
      >
        Submit
        {loading && (
          <LoadingIcon
            icon="puff"
            color="white"
            className="w-5 h-5 ml-2 stroke-2.5 text-white"
          />
        )}
      </Button>
    </div>
  );

  const formatInputDate = (dateString: any) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  };

  return (
    <>
      <div>
        <div className="min-[685px]  block lg:flex justify-between p-2 border-b-2 rounded-md">
          <div className="mb-1 lg:mb-0">
            <h2 className="text-2xl mt-1 font-bold text-primary ">
              Raise Query
            </h2>
          </div>
          <div className="flex justify-start lg:justify-end space-x-2">
            <div>
              <Button
                className="p-2 bg-success text-white"
                onClick={() => setOpenModal(true)}
              >
                <PlusCircle className="pr-1" /> Raise Query
              </Button>
            </div>
            <div>
              {/* <Button
                className="p-2 bg-success text-white"
                onClick={() => handledownload()}
              >
                <Download className="pr-1" /> Download
              </Button> */}

              <Button
                className="p-2 mr-1 text-white"
                variant="success"
                disabled={downloadisLoading}
                onClick={getDownloadData}
              >
                <Download className="mr-1" />
                {downloadisLoading ? "Loading..." : "Download"}
              </Button>
            </div>
          </div>
        </div>

        <div className="bg-white shadow-lg my-4 rounded-md">
          <div className="grid lg:grid-cols-6 md:grid-cols-3 sm:grid-cols-2 gap-4  mt-5 mb-2 p-4  m-auto items-end">
            <div>
              <FormLabel className="whitespace-nowrap">
                STATUS:
                {/* <span className="text-red-400">*</span> */}
              </FormLabel>
              <FormSelect
                value={statusType}
                onChange={(e) => setStatusType(e.target.value)}
              >
                <option value="">Select Status</option>
                {disputeStatus.map((item: any) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </FormSelect>
            </div>
            {/* <div>
              <FormLabel className="whitespace-nowrap">
                CATEGORY:
              </FormLabel>
              <FormSelect
                value={priorityType}
                onChange={(e) => setPriorityType(e.target.value)}
              >
                <option value="">Select Category</option>
                {disputeCategory.map((item: any) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </FormSelect>
            </div> */}


            {/* <div>
              <FormLabel className="whitespace-nowrap">
                Raised For:
              </FormLabel>
              <FormSelect
                value={selectedRaisedFor}
                onChange={(e) => setSelectedRaisedFor(e.target.value)}
              >
                <option value="">Select Raised For</option>
                {disputeRaisedForLookup.map((item: any) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </FormSelect>
            </div> */}
            <div>
              <FormLabel>TICKET NO.</FormLabel>
              <FormInput
                type="text"
                value={ticketNo}
                placeholder="Enter Ticket No..."
                onChange={(e) => setTicketNo(e.target.value)}
              />
            </div>
            <div>
              <FormLabel>START DATE:</FormLabel>
              <FormInput
                type="date"
                value={startMonth}
                max={new Date().toISOString().slice(0, 7)}
                onChange={(e) => setStartMonth(e.target.value)}
              />
            </div>
            <div>
              <FormLabel>END DATE:</FormLabel>
              <FormInput
                type="date"
                value={endMonth}
                min={startMonth || ""}
                max={new Date().toISOString().slice(0, 7)}
                onChange={(e) => setEndMonth(e.target.value)}
              />
            </div>
            <Button
              className="bg-mustard text-white px-4 py-2 rounded-md "
              onClick={handleSearch}
            >
              {" "}
              <Search className="mr-2" /> Search{" "}
            </Button>
            <Button
              className="bg-red-400 text-white px-4 py-2 rounded-md "
              onClick={handleReset}
            >
              <RefreshCcw className="mr-2" /> Reset
            </Button>
          </div>
        </div>

        <div className="bg-white w-full rounded-md shadow-lg overflow-auto">
          {allLoading ? (
            <LoadingIcon />
          ) : (
            <Table sm hover>
              {/* Table headers */}
              <Table.Thead className="bg-mustard text-white">
                <Table.Tr>
                  <Table.Th className="text-right whitespace-nowrap">
                    S.NO.
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    INVOICE NO / AWB NO
                  </Table.Th>
                  <Table.Th className="text-right whitespace-nowrap">
                    QUERY AMOUNT
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    TICKET NO
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    RAISED ON
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    CATEGORY
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    DESCRIPTION
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    STATUS
                  </Table.Th>
                  <Table.Th className="text-left whitespace-nowrap">
                    PRIORITY
                  </Table.Th>
                  <Table.Th className="text-center whitespace-nowrap">
                    ATTACHMENT
                  </Table.Th>
                  <Table.Th className="text-center whitespace-nowrap">
                    CREDIT NOTE
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {getDisputeall?.length >= 1 &&
                  getDisputeall?.map((item: any, index: any) => (
                    <Table.Tr key={index} className="intro-x">
                      <Table.Td className="text-right">
                        {(page - 1) * 10 + index + 1}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {item?.unique_string || ""}
                      </Table.Td>
                      <Table.Td className="text-right whitespace-nowrap">
                        {indianFormat(Number(item?.dispute_amount || "").toFixed(2))}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {item?.ticket_no || ""}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {formatInputDate(item?.created_at || "")}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {getCategoryName(item?.category_id || "")}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {item?.description || ""}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {item?.status || ""}
                      </Table.Td>
                      <Table.Td className="text-left whitespace-nowrap">
                        {item?.priority || ""}
                      </Table.Td>
                      <Table.Td className="text-center whitespace-nowrap">
                        {item?.attachment ? (
                          <div className="flex justify-center">
                            <Link target="_blank" to={`${item?.attachment}`}>
                              <FileText className="text-mustard" />
                            </Link>
                          </div>
                        ) : (
                          ""
                        )}
                      </Table.Td>
                      <Table.Td className="text-center whitespace-nowrap">
                        {item?.credit_note ? (
                          <div className="flex justify-center">
                            <Link
                              target="_blank"
                              to={`${item?.credit_note}?${Math.random()}`}
                            >
                              <FileText className="text-mustard" />
                            </Link>
                          </div>
                        ) : (
                          ""
                        )}
                      </Table.Td>
                    </Table.Tr>
                  ))}
              </Table.Tbody>
            </Table>
          )}
        </div>
        {getDisputeall?.length == 0 ? (
          <p className="text-gray-400 text-center">No Data Found!</p>
        ) : (
          ""
        )}
        {totalPages > 1 && (
          <CommonPagination
            totalpages={totalPages}
            onPageChange={handlePageChange}
            page={page}
          />
        )}

        {openModal && (
          <CommonModal
            open={openModal}
            setOpen={setOpenModal}
            title={"Raise Query"}
            description={Description}
            footer={Footer}
            gridColumns={6}
            // sticky={true}
            size={"xl"}
          />
        )}
      </div>
    </>
  );
}

export default main;

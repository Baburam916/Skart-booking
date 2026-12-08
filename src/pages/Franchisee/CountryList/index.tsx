import React, { useEffect, useState } from "react";
import Table from "../../../base-components/Table";
import { useAlert } from "../../../ContextProvider/AlertContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { getCountryApi } from "../../../AllServices/config.service";
import { dataURItoBlob } from "dropzone";
import { convertJSONtoCSV, useDebounce } from "../../../utils";
import { FormInput } from "../../../base-components/Form";
import Button from "../../../base-components/Button";
import CommonPagination from "../Pagination";
import Lucide from "../../../base-components/Lucide";
import IsLoading from "../../../components/isLoading/isLoading";
import { Globe, User } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

const main = () => {
  const [countryData, setCountryData] = useState([]);
  const { showAlert } = useAlert();
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [offset, setOffset] = useState(0);
  const [page, setPage] = useState<number>(1);
  const [totalpages, setTotalPages] = useState<number>(0);
  const [spinner, setSpinner] = useState(false);
  const handleOffset = (page: number) => {
    setPage(+page);
    setOffset((+page - 1) * 20);
  };

  const getData = async () => {
    setIsLoading(true);
    try {
      const res = await getCountryApi(debouncedSearch.trim(), offset);
      if (res?.status == 200 || res?.status == 204) {
        setCountryData(res?.data?.data || []);
        setTotalPages(res?.data?.count || 0);
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch (error) {
      showAlert("Something went wrong", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const formatData = (data: any) => {
    if (!data || data?.length == 0) return [{ "No Data Found": "" }];
    return data?.map((item: any, index: number) => ({
      "S.No": index + 1,
      "Country Name": item?.country_name || "",
      "Country Code": item?.country_code || "",
    }));
  };

  const handleDownload = async () => {
    try {
      setSpinner(true);
      const res = await getCountryApi();
      if (res?.status == 200 || res?.status == 204) {
        convertJSONtoCSV(formatData(res?.data?.data || []), "country_list.csv");
      } else {
        showAlert(
          res?.data?.message || res?.response?.data?.message || res?.message,
          "error",
        );
      }
    } catch {
      showAlert("Unable to Download CSV", "error");
    } finally {
      setSpinner(false);
    }
  };

  useEffect(() => {
    getData();
  }, [debouncedSearch, offset]);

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
          <div className=" w-full py-3  px-3 border-b border-white commonGradientBooking  rounded-t-[10px]">
            <div className="block lg:flex items-center justify-between w-full z-[4]  relative">
              <div>
                <div className="flex items-center gap-2 mb-2 lg:mb-0">
                  <i className=" w-[25px] h-[25px]  rounded-lg flex items-center justify-center bg-mustard">
                    <Globe className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Country List
                  </h4>
                </div>
              </div>

              <div className="flex items-center">
                <div className="block lg:flex justify-between gap-5 w-full">
                  {/* Responsive form actions */}
                  <div className="flex flex-wrap md:flex-nowrap w-full items-end gap-4">
                    <div className="flex items-center gap-2 w-full md:w-auto">
                      <FormInput
                        type="text"
                        placeholder="Enter Country Name"
                        value={search}
                        className="flex-1 min-w-[180px] border-none h-[34px] rounded-md"
                        onChange={(e) => {
                          setSearch(e.target.value.replace(/\s/g, ""));
                          setOffset(0);
                          setPage(1);
                        }}
                      />

                      <Button
                        className=" bg-red-500 hover:bg-red-600 text-white h-[34px] rounded-md border-none "
                        onClick={() => {
                          setSearch("");
                          setOffset(0);
                          setPage(1);
                        }}
                      >
                        RESET
                      </Button>
                    </div>
                    <Button
                      className="whitespace-nowrap h-[34px] rounded-md bg-green-500 border-none   hover:bg-green-600 disabled:bg-green-400 text-white"
                      disabled={spinner}
                      onClick={() => {
                        handleDownload();
                      }}
                    >
                      DOWNLOAD CSV{" "}
                      {spinner ? (
                        <LoadingIcon
                          icon="puff"
                          color="white"
                          className="w-5 h-5 ml-2 stroke-2.5 text-white"
                        />
                      ) : (
                        <Lucide
                          icon="Download"
                          className="w-4 h-4 ml-2 stroke-2.5"
                        />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="w-full " data-aos="fade-up">
              <div className="overflow-x-auto">
                {countryData.length > 0 ? (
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
                          COUNTRY NAME
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          COUNTRY FLAG
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          COUNTRY CODE
                        </Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {countryData?.map((data, index) => (
                        <Table.Tr
                          key={index}
                          className={`text-center intro-x capitalize `}
                        >
                          <Table.Td className="border">
                            {(page - 1) * 20 + (index + 1)}.
                          </Table.Td>
                          <Table.Td className="border">
                            {data?.country_name}
                          </Table.Td>
                          <Table.Td className="border">
                            <div className="flex justify-center">
                              <img
                                src={`https://flagsapi.com/${data?.country_code}/flat/32.png`}
                                alt={data?.country_code}
                              />
                            </div>
                          </Table.Td>
                          <Table.Td className="border">
                            {data?.country_code}
                          </Table.Td>
                        </Table.Tr>
                      ))}
                    </Table.Tbody>
                  </Table>
                ) : isLoading ? (
                  <IsLoading />
                ) : (
                  <p className="text-gray-400 text-center">No Data Found!</p>
                )}
              </div>
              {totalpages > 1 && (
                <CommonPagination
                  totalpages={+totalpages}
                  onPageChange={handleOffset}
                  page={+page}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default main;

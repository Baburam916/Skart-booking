import React, { useEffect, useState } from "react";
import Table from "../../../base-components/Table";
import { productTypesApi } from "../../../AllServices/config.service";
import { useAlert } from "../../../ContextProvider/AlertContext";
import LoadingIcon from "../../../base-components/LoadingIcon";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import IsLoading from "../../../components/isLoading/isLoading";
import { User, UserCheck } from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";

const main = () => {
  const { franchiseeId } = useFranchisee();
  const [productsData, setProductData] = useState([]);
  const { showAlert } = useAlert();
  const [isLoading, setIsLoading] = useState(false);
  const getData = async () => {
    setIsLoading(true);
    try {
      const res = await productTypesApi(franchiseeId);

      if (res?.status == 200) {
        setProductData(res?.data?.data);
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

  useEffect(() => {
    getData();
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
                    <UserCheck className="w-[17px]  text-[#fff] " />
                  </i>
                  <h4 className="text-[16px] font-medium text-white ">
                    Service Provider
                  </h4>
                </div>
              </div>
            </div>
          </div>

          <div className="p-2  lg:p-6">
            <div className="w-full  relative" data-aos="fade-up">
              <div className="overflow-x-auto">
                {productsData.length > 0 ? (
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
                          PRODUCT
                        </Table.Th>
                        <Table.Th className="whitespace-nowrap border">
                          PRODUCT TYPE
                        </Table.Th>
                      </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>
                      {productsData?.map((data, index) => (
                        <Table.Tr
                          key={index}
                          className={`text-center intro-x capitalize `}
                        >
                          <Table.Td className="border">{index + 1}.</Table.Td>
                          <Table.Td className="border">
                            {data?.parent_vendor}
                          </Table.Td>
                          <Table.Td className="border">
                            {data?.product_name}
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default main;

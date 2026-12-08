import React, { useState, useEffect } from "react";
import { useFranchisee } from "../../../ContextProvider/FranchiseeContext";
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  Globe,
  Wallet,
  PackageSearch,
  FileText,
  Headphones,
  LayoutDashboard,
  HelpCircle,
} from "lucide-react";
import AOS from "aos";
import "aos/dist/aos.css";


type FaqItem = {
  id: number;
  icon: React.ComponentType<{ className?: string }>;
  question: string;
  answer: string;
  link: string;
  hidden?: boolean;
};

const main = () => {
  const { gstStatus, isDirectCust } = useFranchisee();
  const [openId, setOpenId] = useState<number | null>(1);

  const faqs: FaqItem[] = [
    {
      id: 1,
      icon: Globe,
      question: "How to Book an International Shipment?",
      answer:
        "A step-by-step walkthrough for creating and booking an international shipment online.",
      link: "https://scribehow.com/shared/How_to_Book_an_International_Shipment_Online__VnFfE8gxQA2IZiBB9XSxPg",
    },
    {
      id: 2,
      icon: Wallet,
      question: "How to Recharge Your Account Using Cashfree Payment?",
      answer:
        "Learn how to add funds to your wallet securely using the Cashfree payment gateway.",
      link: "https://scribehow.com/shared/How_to_Recharge_Your_Account_Using_Cashfree_Payment__03fM4_71S7-JZvlopDeejA",
    },
    {
      id: 3,
      icon: PackageSearch,
      question: "How to Track Shipment Using Airwaybill Number?",
      answer:
        "Find out how to check the live status of any shipment using its Airwaybill (AWB) number.",
      link: "https://scribehow.com/shared/Track_Shipment_Using_Airwaybill_Number__WZEzJZc1Ra6hip1h3flUNA",
    },
    {
      id: 4,
      icon: FileText,
      question: "How to Create and Download B2C Shipper Invoice?",
      answer:
        "See how to generate a B2C shipper invoice and download it for your records.",
      link: "https://scribehow.com/shared/Create_and_Download_B2C_Shipper_Invoice__WMDiMpWOTh2uDgV_XRiE-A",
    },
    {
      id: 5,
      icon: Headphones,
      question: "How to Contact sKart Express Support?",
      answer:
        "All the ways to reach the sKart Express support team when you need help.",
      link: "https://scribehow.com/shared/How_To_Contact_Skart_Express_Support__E_ae7_sDS8K4mKiK1BiuMw",
    },
    {
      id: 6,
      icon: LayoutDashboard,
      question: "How to Access the Invoice Dashboard on sKart?",
      answer:
        "Navigate to the Invoice Dashboard to view, filter and manage all your invoices.",
      link: "https://scribehow.com/shared/Accessing_the_Invoice_Dashboard_on_sKart__6afCLzJHTYedIMAAHjV5Tg",
      hidden: Boolean(isDirectCust) && String(gstStatus) === "2",
    },
  ];

  const visibleFaqs = faqs.filter((f) => !f.hidden);

  const toggle = (id: number) => setOpenId((prev) => (prev === id ? null : id));

useEffect(() => {
  AOS.init({
    duration: 1000,
    once: true,
    offset: 100,
  });
}, []);

  return (
    <div className="w-full lg:w-[1000px] mt-6 mb-4 m-auto " data-aos="fade-up">
      <div className="mt-1 w-full bg-white rounded-[10px] border border-white">
        <div className="w-full py-3 px-3 border-b border-white commonGradientBooking rounded-t-[10px]">
          <div className="block lg:flex items-center justify-between w-full z-[4] relative">
            <div className="flex items-center gap-2 mb-2 lg:mb-0">
              <i className="w-[25px] h-[25px] rounded-lg flex items-center justify-center bg-mustard">
                <BookOpen className="w-[17px] text-[#fff]" />
              </i>
              <h4 className="text-[16px] font-medium text-white">
                Knowledge Base
              </h4>
            </div>
          </div>
        </div>

        <div className="p-3 lg:p-6" data-aos="fade-up">
          {/* Section intro */}
          <div className="flex items-start gap-3 mb-5">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-mustard/10 flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-mustard" />
            </div>
            <div>
              <h2 className="text-[17px] font-semibold text-ink leading-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-[13px] text-muted mt-1">
                Quick guides to help you get the most out of sKart.
              </p>
            </div>
          </div>

          {/* FAQ list */}
          <div className="flex flex-col gap-3">
            {visibleFaqs.map((faq, index) => {
              const isOpen = openId === faq.id;
              const Icon = faq.icon;
              return (
                <div
                  key={faq.id}
                  className={`group rounded-xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-mustard/60 shadow-[0_6px_20px_-8px_rgba(0,0,0,0.15)]"
                      : "border-slate-200 hover:border-mustard/40 hover:shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(faq.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${faq.id}`}
                    className="w-full flex items-center gap-3 lg:gap-4 px-4 py-3.5 lg:px-5 lg:py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mustard/40 rounded-xl"
                  >
                    <span
                      className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors duration-300 ${
                        isOpen
                          ? "bg-mustard text-white"
                          : "bg-mustard/10 text-mustard group-hover:bg-mustard/20"
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </span>

                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-semibold tracking-wider uppercase text-muted mb-0.5">
                        Guide {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`block text-[14px] lg:text-[15px] font-medium leading-snug transition-colors ${
                          isOpen ? "text-mustard-deep" : "text-ink"
                        }`}
                      >
                        {faq.question}
                      </span>
                    </span>

                    <span
                      className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        isOpen
                          ? "bg-mustard border-mustard text-white rotate-180"
                          : "border-slate-200 text-slate-500 group-hover:border-mustard/50 group-hover:text-mustard"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  <div
                    id={`faq-panel-${faq.id}`}
                    role="region"
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="mx-4 lg:mx-5 mb-4 lg:ml-[76px] pt-3 border-t border-dashed border-slate-200">
                        <p className="text-[13.5px] leading-relaxed text-slate-600">
                          {faq.answer}
                        </p>
                        <a
                          href={faq.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-3 px-3.5 py-2 rounded-lg bg-mustard text-white text-[13px] font-medium shadow-sm hover:bg-mustard-deep transition-colors"
                        >
                          View step-by-step guide
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default main;

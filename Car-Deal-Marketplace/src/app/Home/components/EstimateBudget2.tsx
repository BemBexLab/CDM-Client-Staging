"use client";

import Image from "next/image";
import { useState } from "react";

const inputClassName =
  "h-[54px] w-full rounded-full border-0 bg-white px-5 text-[17px] text-[#313131] outline-none appearance-none sm:h-[58px] sm:px-6 sm:text-[18px] lg:h-[62px] lg:px-7 lg:text-[19px]";

function Chevron() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="#202020"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function EstimateBudget2() {
  const [downPayment, setDownPayment] = useState("$2,350");
  const [loanTerm, setLoanTerm] = useState("60 months");
  const [creditScore, setCreditScore] = useState("700-749");
  const [monthlyPayment, setMonthlyPayment] = useState("$418");

  return (
    <section className="overflow-hidden bg-white py-14 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-[1920px]">
        <div className="px-6 text-center sm:px-10 lg:px-12">
          <h2 className="text-[40px] font-semibold leading-none tracking-[-0.04em] text-[#26272B] sm:text-[48px] lg:text-[62px] xl:text-[66px]">
            Estimate Your Budget
          </h2>
          <div className="mx-auto mt-4 h-[4px] w-[150px] rounded-full bg-[#8710C0] sm:w-[190px] lg:mt-5 lg:w-[250px]" />
          <p className="mx-auto mt-4 max-w-[760px] text-[16px] leading-[1.45] text-[#6A666E] sm:text-[18px] lg:mt-5 lg:text-[21px]">
            Then get personalized rates with no impact on your credit score
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-8 sm:gap-10 lg:mt-14 lg:flex-row lg:items-center lg:gap-0 xl:mt-16">
          <div className="relative z-10 flex w-full justify-center lg:min-h-[640px] lg:flex-[0_0_51%] lg:justify-start lg:items-center xl:min-h-[690px]">
            <div className="relative h-[190px] w-[340px] max-w-none sm:h-[250px] sm:w-[470px] md:h-[320px] md:w-[620px] lg:absolute lg:left-[-350px] lg:top-1/2 lg:h-[540px] lg:w-[1100px] lg:-translate-y-1/2 xl:left-[-440px] xl:top-1/2 xl:h-[640px] xl:w-[1260px] xl:-translate-y-1/2 2xl:left-[-480px] 2xl:top-1/2 2xl:h-[690px] 2xl:w-[1360px] 2xl:-translate-y-1/2">
              <Image
                src="/Home/image 1.png"
                alt="Top view car"
                fill
                priority
                className="object-contain object-left"
                sizes="(min-width: 1536px) 1280px, (min-width: 1280px) 1180px, (min-width: 1024px) 1020px, 100vw"
              />
            </div>
          </div>

          <div className="relative z-20 min-w-0 w-full px-4 sm:px-8 lg:flex-[0_0_49%] lg:px-0 lg:pr-10 xl:pr-16 2xl:pr-24">
            <div className="mx-auto w-full max-w-[760px] overflow-hidden rounded-[24px] bg-[#F1E3F8] px-4 py-5 sm:px-6 sm:py-7 md:px-8 md:py-8 lg:mr-0 lg:max-w-none lg:rounded-[28px] lg:px-[68px] lg:py-[44px] xl:px-[70px] xl:py-[46px]">
              <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2 lg:gap-x-7 lg:gap-y-5">
                <div className="min-w-0">
                  <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                    Est. down payment
                  </label>
                  <input
                    type="text"
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                    className={inputClassName}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                    Loan term
                  </label>
                  <div className="relative">
                    <select
                      value={loanTerm}
                      onChange={(e) => setLoanTerm(e.target.value)}
                      className={`${inputClassName} pr-14`}
                    >
                      <option>36 months</option>
                      <option>48 months</option>
                      <option>60 months</option>
                      <option>72 months</option>
                    </select>
                    <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 sm:right-6">
                      <Chevron />
                    </span>
                  </div>
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                    Credit score
                  </label>
                  <input
                    type="text"
                    value={creditScore}
                    onChange={(e) => setCreditScore(e.target.value)}
                    className={inputClassName}
                  />
                </div>

                <div className="min-w-0">
                  <label className="mb-2 block text-[16px] text-[#37343A] sm:mb-3 sm:text-[18px]">
                    Est. monthly payment
                  </label>
                  <div className="relative">
                    <select
                      value={monthlyPayment}
                      onChange={(e) => setMonthlyPayment(e.target.value)}
                      className={`${inputClassName} pr-14`}
                    >
                      <option>$318</option>
                      <option>$368</option>
                      <option>$418</option>
                      <option>$468</option>
                    </select>
                    <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 sm:right-6">
                      <Chevron />
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-1 sm:mt-10 sm:gap-2 lg:mt-16 lg:flex-row lg:items-end lg:gap-2">
                <div className="text-[58px] font-semibold leading-[0.9] tracking-[-0.07em] text-[#8302BF] sm:text-[78px] lg:text-[132px] xl:text-[148px]">
                  $22,119
                </div>
                <div className="text-[16px] text-[#68646C] sm:pb-1 sm:text-[18px] lg:pb-[18px] lg:text-[19px]">
                  with 9.79% APR
                </div>
              </div>

              <button
                type="button"
                className="mt-8 h-[60px] w-full rounded-full bg-[#8302BF] text-[18px] font-medium text-white transition hover:bg-[#6f00a5] sm:mt-10 sm:h-[66px] sm:text-[19px] lg:mt-14 lg:h-[72px] lg:text-[20px]"
              >
                Get pre-qualified
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

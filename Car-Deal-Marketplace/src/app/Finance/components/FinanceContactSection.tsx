import Link from "next/link";

export default function FinanceContactSection() {
  const lenders = [
    {
      name: "Capital One",
      phone: "1-800-689-1789",
      link: "#capital-one",
    },
    {
      name: "Chase",
      phone: "1-800-542-2217",
      link: "#chase",
    },
    {
      name: "Global Lending Services (GLS)",
      phone: "1-877-856-5029",
      link: "#gls",
    },
    {
      name: "Westlake Financial",
      phone: "1-866-669-0679",
      link: "#westlake",
    },
  ];

  return (
    <section className="my-20 px-4"> {/* Top & bottom spacing OUTSIDE the component */}
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="bg-[#EFE3F5] rounded-3xl p-6 md:p-8 max-w-2xl w-full font-geistmono">
          <h2 className="text-center text-2xl font-bold text-gray-800 my-4">
            Didn&apos;t get your question answered?
          </h2>
          <p className="text-center text-gray-700 mb-4 font-semibold my-4">
            Reach out to our participating lenders directly.
          </p>

          <div className="space-y-6">
            {lenders.map((lender, index) => (
              <div key={index} className="text-center">
                <span className="text-gray-700">{lender.name}: </span>
                <span className="text-[#7800B0] font-semibold">{lender.phone}</span>
                <span className="text-gray-700"> or visit </span>
                <Link href={lender.link} className="text-[#7800B0] hover:underline">
                  here
                </Link>
              </div>
            ))}
          </div>

          <div className="text-center mt-4">
            <span className="text-gray-700">For all other questions, ask us </span>
            <Link href="#support" className="text-[#7800B0] hover:underline">
              here
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

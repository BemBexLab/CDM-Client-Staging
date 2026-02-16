export default function NotifyMe() {
  return (
    <section className="max-w-[1300px] mx-auto flex items-start justify-center px-4 relative pt-6 md:pt-10 lg:pt-16 overflow-visible mb-10">
  {/* Purple background container */}
  <div className="relative bg-[#EFE3F5] w-full rounded-lg flex flex-col justify-center items-center gap-6 px-6 py-20 text-center">
    {/* Text content */}
    <div className="flex flex-col items-center gap-5 z-10">
      <div className="text-center">
        <h2 className="text-[#282828]  font-bold text-[36px] md:text-[42px] capitalize font-inter">
          Notify me of new listings like this one
        </h2>
        <div className="w-1/5 h-1 bg-[#7800B0] mt-2 mx-auto rounded-full"></div>
      </div>

    </div>

    {/* Search form */}
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-3/4  mt-2">
      <input
        type="email"
        placeholder="Search"
        className="w-full sm:flex-1 px-6 py-3 rounded-full text-black text-sm border bg-white border-gray-300 outline-none"
      />
      <button className="bg-[#7800B0] hover:bg-[#5a0080] text-white text-sm font-semibold px-12 py-3 rounded-full">
        Email me
      </button>
    </div>

    <p className="text-[#626262] font-['Helvetica_Now_Display'] text-[12px] md:text-[15px] font-normal mt-2">
        By clicking &quot;Email me,&quot; you agree to our <span className="underline">Privacy Policy</span> and <span className="underline">Terms of Use</span>.
      </p>
  </div>
</section>

  );
}

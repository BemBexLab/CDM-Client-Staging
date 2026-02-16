
export default function QuestionsAnswers() {
  
    return (
    <section className="my-20 px-4 md:mx-20 lg:mx-40 xl:mx-36"> {/* Top & bottom spacing OUTSIDE the component */}
      <div className="flex justify-center items-center min-h-[300px] ">
        <div className="bg-[#EFE3F5] rounded-xl p-6 md:p-8 w-full xl:py-20">
          <h2 className="text-center text-[#282828] font-bold  text-[26px] md:text-[42px] capitalize">
            Want additional car pricing insights? Reach out to us.
          </h2>
          <p className="text-center text-[#626262] mb-4">
            Email our PR team <span className="underline underline-offset-4" style={{ textDecorationThickness: "1px" }} >atpr@cargurus.com</span>
          </p>

        </div>
      </div>
    </section>
  );
}

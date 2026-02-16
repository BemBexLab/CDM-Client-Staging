import React, { ReactNode } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ children, className = "", ...props }) => {
  return (
    <button
      className={`py-3 px-4  justify-center flex items-center text-center rounded-full border border-[#7800B0] bg-[#7800B0] text-white text-[12px] xl:text-[15px] font-normal hover:bg-transparent hover:border-[#7800B0] hover:text-[#7800B0] transition-colors duration-300 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

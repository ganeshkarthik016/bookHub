import React, { useId } from "react";

const Input = React.forwardRef(function Input(
    { label,
      type = "text", 
      className = "", 
      ...props },
    ref
) {
    const id = useId();

    return (
        <div className="w-full">
            {label && (
                <label 
                    className="mb-1 inline-block text-sm font-medium text-gray-700" 
                    htmlFor={id}
                >
                    {label}
                </label>
            )}
            <input
                type={type}
                className={`field ${className}`}
                ref={ref}
                id={id}
                {...props}
            />
        </div>
    );
});

export default Input;
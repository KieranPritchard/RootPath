import React from "react";

// Stores the types for the props
interface ContentBackgroundProps {
    children: React.ReactNode;
}

function Container({ children }: ContentBackgroundProps) {
    return (
        <div className="w-full max-w-2xl">
            {children}
        </div>
    );
}

export default Container;
import { Card } from "@/components/ui/card";
import React from "react";

// Stores the types for the props
interface ContentBackgroundProps {
    children: React.ReactNode;
}

function Container({ children }: ContentBackgroundProps) {
    return (
        <Card className="m-2 w-full max-w-6xl rounded-2xl border-border/40 p-8 shadow-lg shadow-primary/5 md:m-4 md:p-12 lg:max-h-[92dvh] lg:overflow-y-auto">
            {children}
        </Card>
    );
}

export default Container;
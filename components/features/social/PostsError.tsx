import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

// TODO: Add comments to ensure clarity on the purpose of each section and prop
// TODO: Consider adding a retry limit to prevent infinite retries in case of persistent errors
// TODO: Add an interface for the props to improve type safety and readability

export default function PostsError({
    setState,
    setAttempt,
}: {
    setState: React.Dispatch<React.SetStateAction<{ status: "loading" | "error" }>>;
    setAttempt: React.Dispatch<React.SetStateAction<number>>;
}) {
    return (
        <section className="flex flex-col gap-3">
            <div className="space-y-1 px-1">
                <div className="flex items-center gap-2.5">
                    <div className="h-0.5 w-4 rounded-full bg-primary" />
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">
                        Social
                    </span>
                </div>
                <h2 className="text-xl font-bold leading-tight tracking-tight text-foreground md:text-2xl">
                    Latest from X
                </h2>
                <motion.div
                    className="h-1 rounded-full bg-primary"
                    initial={{ width: 0 }}
                    whileInView={{ width: 48 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                />
            </div>
            <Card className="items-start gap-3 p-5">
                <p className="text-sm text-muted-foreground">
                    Posts couldn&rsquo;t be loaded. Check your connection and try again.
                </p>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        setState({ status: "loading" });
                        setAttempt((n) => n + 1);
                    }}
                >
                    Try again
                </Button>
            </Card>
        </section>
    )
}
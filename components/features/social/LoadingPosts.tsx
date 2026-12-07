import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";

export default function LoadingPosts({ limit = 4 }: { limit?: number }) {
    return (
        <section className="flex flex-col gap-3" aria-busy="true" aria-label="Loading posts">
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
            <div className="grid gap-3">
                {Array.from({ length: Math.min(limit, 4) }).map((_, i) => (
                    <Card key={i} className="gap-4 p-5">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-20 w-full" />
                        <Skeleton className="h-4 w-1/2" />
                    </Card>
                ))}
            </div>
        </section>
    )
}
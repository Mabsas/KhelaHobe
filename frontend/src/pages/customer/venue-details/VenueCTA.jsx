import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

function VenueCTA() {
    return (
        <section className="bg-[#071426]">
            <div className="mx-auto flex w-full flex-col items-center justify-between gap-6 px-5 py-12 text-center sm:px-8 md:flex-row md:text-left lg:px-12 2xl:px-16">
                <div>
                    <h2 className="text-2xl font-bold text-white">
                        Make your next match happen.
                    </h2>

                    <p className="mt-2 text-sm text-slate-400">
                        Find your resource and get ready to play.
                    </p>
                </div>

                <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
                >
                    Explore more venues
                    <ArrowRight size={18} />
                </Link>
            </div>
        </section>
    );
}

export default VenueCTA;
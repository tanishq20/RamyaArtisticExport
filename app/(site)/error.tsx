"use client";
import Band from "@/components/Band";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <Band title="Something went wrong" text="Please try again. You can also write to us from the contact page."><div className="row"><button className="solid" onClick={reset}>Try again</button><a className="btn" href="/contact">Contact us</a></div></Band>;
}

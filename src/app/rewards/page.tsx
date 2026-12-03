import type { Metadata } from "next";
import { MemberClub } from "@/components/account/MemberClub";

export const metadata: Metadata = {
  title: "點數商店｜PURESPOT",
  description:
    "查看可用點數，以點數兌換指定商品與優惠券，兌換前可查看等級限制與使用條件。",
};

export default function RewardsShopPage() {
  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#faf6f0] pb-20 text-[#302b26]"
    >
      <MemberClub standalone />
    </main>
  );
}

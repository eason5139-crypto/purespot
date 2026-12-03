"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
const tools=[["/care/compass","選物羅盤"],["/care/ingredients","成分放大鏡"],["/care/packing","旅前打包桌"],["/care/feeding","餵食時鐘"],["/care/refill","存糧週期"],["/care/transition","換糧陪跑"],["/care/missions","探索任務"]];
export function CareToolNav(){const path=usePathname();return <nav className="route-tool-nav" aria-label="切換照顧工具">{tools.map(([href,label])=><Link key={href} href={href!} aria-current={path===href?"page":undefined}>{label}</Link>)}</nav>;}

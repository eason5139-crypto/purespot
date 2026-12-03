"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LayoutDashboard } from "lucide-react";
const names:Record<string,string>={dashboard:"營運總覽",analytics:"數據分析",content:"網站內容",media:"網站圖片",promotions:"站內活動",surveys:"問卷與回饋",products:"商品管理",inventory:"庫存管理",orders:"訂單管理",support:"客服管理",assistant:"小P 貓咪助理",members:"會員管理",membership:"會員規則與優惠",community:"內容審核"};
export function AdminWorkspaceHeader(){const section=usePathname().split("/")[2]??"dashboard";return <header className="admin-workspace-header"><div><LayoutDashboard size={17}/><span>PURESPOT 管理中心 /</span><strong>{names[section]??"工作台"}</strong></div><Link href="/" target="_blank" rel="noopener noreferrer">查看官網<ArrowUpRight size={15}/></Link></header>;}

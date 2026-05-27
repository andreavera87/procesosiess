"use client"

import * as React from "react"
import { LayoutDashboard, FileText, ClipboardList, Settings, LogOut, ChevronRight, BarChart3, Users, Building2 } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { currentUser } from "@/lib/mock-data"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Procesos', href: '/admin/procesos', icon: ClipboardList },
  { name: 'Documentos', href: '/admin/documentos', icon: FileText },
  { name: 'Reportes', href: '/admin/reportes', icon: BarChart3 },
]

const adminItems = [
  { name: 'Usuarios', href: '/admin/usuarios', icon: Users },
  { name: 'Dependencias', href: '/admin/dependencias', icon: Building2 },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r shadow-2xl">
      <SidebarHeader className="h-20 flex flex-col justify-center px-6 border-b bg-primary text-white">
        <div className="flex items-center gap-3">
          <div className="bg-white p-1 rounded-sm">
            <svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
               <rect width="100" height="100" fill="#00539C"/>
               <path d="M20 20H80V80H20V20Z" fill="white"/>
               <rect x="35" y="35" width="30" height="30" fill="#00539C"/>
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tighter uppercase">IESS DNPR</h1>
            <p className="text-[9px] opacity-80 font-bold uppercase tracking-widest">Modelo GC-M01</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="bg-white">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-2 opacity-50">Menú Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.name}
                    className="hover:bg-slate-50 transition-colors py-6"
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className={cn("size-5", pathname === item.href ? "text-primary" : "text-slate-400")} />
                      <span className={cn("text-xs font-bold uppercase tracking-tight", pathname === item.href ? "text-primary" : "text-slate-600")}>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {currentUser.role === 'Alta Gerencia' && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-[10px] font-black uppercase tracking-widest px-4 py-2 opacity-50">Administración</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === item.href}
                      tooltip={item.name}
                      className="hover:bg-slate-50 transition-colors py-6"
                    >
                      <Link href={item.href} className="flex items-center gap-3">
                        <item.icon className={cn("size-5", pathname === item.href ? "text-primary" : "text-slate-400")} />
                        <span className={cn("text-xs font-bold uppercase tracking-tight", pathname === item.href ? "text-primary" : "text-slate-600")}>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t p-4 bg-slate-50">
        <div className="flex items-center gap-3 px-2 py-3 bg-white rounded-xl shadow-sm border border-slate-100">
          <Avatar className="size-9 border-2 border-primary/20">
            <AvatarImage src={currentUser.avatarUrl} />
            <AvatarFallback className="bg-primary/5 text-primary font-bold">{currentUser.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[11px] font-black uppercase truncate text-slate-900">{currentUser.name}</span>
            <span className="text-[9px] font-bold text-primary uppercase tracking-tighter truncate">{currentUser.role}</span>
          </div>
          <LogOut className="ml-auto size-4 text-slate-400 hover:text-destructive cursor-pointer transition-colors" />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ")
}


"use client"

import * as React from "react"
import { LayoutDashboard, FileText, ClipboardList, LogOut, BarChart3, Users, Building2, ShieldCheck } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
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
import { cn } from "@/lib/utils"
import { useAuth } from "@/firebase"
import { signOut } from "firebase/auth"
import { ASSETS } from "@/app/lib/assets"

const navigation = [
  { name: 'Tablero', href: '/admin', icon: LayoutDashboard },
  { name: 'Procesos', href: '/admin/procesos', icon: ClipboardList },
  { name: 'Usuarios', href: '/admin/usuarios', icon: Users },
  { name: 'Documentos', href: '/admin/documentos', icon: FileText },
  { name: 'Reportes', href: '/admin/reportes', icon: BarChart3 },
]

const adminItems = [
  { name: 'Dependencias', href: '/admin/dependencias', icon: Building2 },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const auth = useAuth()

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth)
      router.push("/login")
    }
  }

  return (
    <Sidebar className="border-r shadow-2xl">
      <SidebarHeader className="h-24 flex flex-col justify-center px-6 border-b bg-primary text-white">
        <div className="flex items-center gap-4">
          <div className="bg-white p-1.5 rounded-xl shadow-lg flex items-center justify-center size-12 overflow-hidden">
            {ASSETS.logo ? (
              <img src={ASSETS.logo} alt="Logo" className="size-full object-contain" />
            ) : (
              <ShieldCheck className="size-8 text-primary" />
            )}
          </div>
          <div className="flex flex-col">
            <h1 className="text-[13px] font-black tracking-tighter uppercase leading-none">IESS DNPR</h1>
            <p className="text-[8px] opacity-70 font-bold uppercase tracking-[0.2em] mt-1.5">Modelo GC-M01</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent className="bg-white">
        <SidebarGroup className="mt-4">
          <SidebarGroupLabel className="text-[9px] font-black uppercase tracking-[0.2em] px-4 py-3 opacity-40">Navegación Estratégica</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.name}
                    className={cn(
                      "transition-all duration-200 py-6 rounded-xl border border-transparent",
                      pathname === item.href 
                        ? "bg-primary/5 border-primary/10 shadow-sm" 
                        : "hover:bg-slate-50"
                    )}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className={cn("size-5", pathname === item.href ? "text-primary" : "text-slate-400")} />
                      <span className={cn("text-[11px] font-bold uppercase tracking-tight", pathname === item.href ? "text-primary" : "text-slate-600")}>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-[9px] font-black uppercase tracking-[0.2em] px-4 py-3 opacity-40">Infraestructura</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-2">
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.name}
                    className={cn(
                      "transition-all duration-200 py-6 rounded-xl border border-transparent",
                      pathname === item.href 
                        ? "bg-primary/5 border-primary/10 shadow-sm" 
                        : "hover:bg-slate-50"
                    )}
                  >
                    <Link href={item.href} className="flex items-center gap-3">
                      <item.icon className={cn("size-5", pathname === item.href ? "text-primary" : "text-slate-400")} />
                      <span className={cn("text-[11px] font-bold uppercase tracking-tight", pathname === item.href ? "text-primary" : "text-slate-600")}>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      
      <SidebarFooter className="border-t p-4 bg-slate-50/50">
        <div className="flex items-center gap-3 px-3 py-4 bg-white rounded-2xl shadow-sm border border-slate-100 group transition-all hover:shadow-md">
          <Avatar className="size-10 border-2 border-primary/10 transition-transform group-hover:scale-105">
            <AvatarImage src={currentUser.avatarUrl} />
            <AvatarFallback className="bg-primary/5 text-primary font-black text-xs">{currentUser.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden flex-1">
            <span className="text-[10px] font-black uppercase truncate text-slate-800 tracking-tight">{currentUser.name}</span>
            <span className="text-[8px] font-bold text-primary uppercase tracking-widest mt-0.5">{currentUser.role}</span>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-destructive/5 text-slate-300 hover:text-destructive transition-colors"
            title="Cerrar Sesión"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

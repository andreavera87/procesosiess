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
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Procesos', href: '/procesos', icon: ClipboardList },
  { name: 'Documentos', href: '/documentos', icon: FileText },
  { name: 'Reportes', href: '/reportes', icon: BarChart3 },
]

const adminItems = [
  { name: 'Usuarios', href: '/admin/usuarios', icon: Users },
  { name: 'Dependencias', href: '/admin/dependencias', icon: Building2 },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r">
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
            <h1 className="text-sm font-bold tracking-tight">IESS DNPR</h1>
            <p className="text-[10px] opacity-80">Gestor Ágil de Procesos</p>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    tooltip={item.name}
                  >
                    <Link href={item.href}>
                      <item.icon className="size-4" />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {currentUser.role === 'Alta Gerencia' && (
          <SidebarGroup>
            <SidebarGroupLabel>Administración</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.name}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === item.href}
                      tooltip={item.name}
                    >
                      <Link href={item.href}>
                        <item.icon className="size-4" />
                        <span>{item.name}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 px-2 py-3 bg-secondary/50 rounded-lg">
          <Avatar className="size-8">
            <AvatarImage src={currentUser.avatarUrl} />
            <AvatarFallback>{currentUser.name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-semibold truncate">{currentUser.name}</span>
            <span className="text-[10px] text-muted-foreground truncate">{currentUser.role}</span>
          </div>
          <LogOut className="ml-auto size-4 text-muted-foreground hover:text-destructive cursor-pointer" />
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

"use client";

import { useCallback, useMemo, useState, useEffect } from "react";
import {
  SidebarNavigation,
  SidebarNavigationProps,
} from "@/components/navigation/SidebarNavigation";
import {
  ClipboardListIcon,
  EyeIcon,
  LifeBuoy,
  LandPlotIcon,
  LayoutDashboardIcon,
  PackageMinusIcon,
  PackagePlusIcon,
  TagIcon,
  TruckIcon,
  UserCircle,
  Users2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { branding } from "@/config/branding";


export default function ProductSidebar() {
  const { theme, setTheme, resolvedTheme: nextResolvedTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);
  // Needed to render a stable theme on the server and switch after hydration without mismatches.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setIsMounted(true), []);

  const themeFromProvider = (nextResolvedTheme ?? theme ?? "light") === "dark" ? "dark" : "light";
  // Keep the initial render stable (light) to avoid SSR/CSR mismatches; switch to actual theme after mount.
  const resolvedTheme = isMounted ? themeFromProvider : "light";

  const handleThemeToggle = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const sidebarProps = useMemo<SidebarNavigationProps>(() => {
    const coreItems = [
      {
        id: "dashboard",
        label: "Panel principal",
        icon: LayoutDashboardIcon,
        href: "/dashboard",
      },
      {
        id: "cuenta",
        label: "Mi cuenta",
        icon: UserCircle,
        href: "/cuenta",
      },
      {
        id: "insights",
        label: "Vistas y reportes",
        icon: EyeIcon,
        href: "/vistas",
      },
      {
        id: "help",
        label: "Centro de ayuda",
        icon: LifeBuoy,
        href: "/help",
      },
      // {
      //   id: "support",
      //   label: "Centro de ayuda",
      //   icon: CircleQuestionMarkIcon,
      //   href: "/help",
      // },
    ];

    const operationsItems = [
      {
        id: "registro-movimientos",
        label: "Registro de movimientos",
        icon: ClipboardListIcon,
        href: "/acciones/movimientos",
      },
    ];

    const adminItems = [
      {
        id: "admin-productos",
        label: "Productos",
        icon: PackagePlusIcon,
        href: "/admin/productos",
      },
      {
        id: "admin-locaciones",
        label: "Locaciones",
        icon: LandPlotIcon,
        href: "/admin/locaciones",
      },
      {
        id: "admin-categorias",
        label: "Categorias",
        icon: TagIcon,
        href: "/admin/categorias",
      },
      {
        id: "admin-marcas",
        label: "Marcas",
        icon: PackageMinusIcon,
        href: "/admin/marcas",
      },
      {
        id: "admin-proveedores",
        label: "Proveedores",
        icon: TruckIcon,
        href: "/admin/proveedores",
      },
      {
        id: "admin-personas",
        label: "Personas",
        icon: Users2,
        href: "/admin/personas",
      },
    ];

    return {
      variant: resolvedTheme,
      brand: {
        name: branding.name,
        tagline: branding.tagline,
        badge: branding.badge,
        badgeHref: branding.badgeHref,
        headerImageSrc: branding.headerImageSrc,
      },
      onThemeToggle: handleThemeToggle,
      currentTheme: resolvedTheme,
      sections: [
        {
          title: "Funciones principales",
          id: "core",
          items: coreItems,
        },
        {
          title: "Operaciones",
          id: "ops",
          items: operationsItems,
        },
        {
          title: "Administracion",
          id: "admin",
          items: adminItems,
        },
      ],
      user: {
        name: branding.supportName,
        avatarSrc: branding.supportAvatarSrc,
        caption: branding.supportCaption,
        href: "/cuenta",
      },
    };
  }, [handleThemeToggle, resolvedTheme]);

  return <SidebarNavigation {...sidebarProps} />;
}

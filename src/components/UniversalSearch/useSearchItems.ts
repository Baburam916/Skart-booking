import { useMemo } from "react";
import { useAppSelector } from "../../stores/hooks";
import { selectSideMenu, Menu } from "../../stores/sideMenuSlice";
import { useLogin } from "../../ContextProvider/LoginContext";

export interface SearchItem {
  title: string;
  group: string;
  pathname: string;
  icon: Menu["icon"];
}

export default function useSearchItems(): SearchItem[] {
  const menu = useAppSelector(selectSideMenu);
  const { userdata } = useLogin();

  return useMemo(() => {
    const perms: any[] = userdata?.role_permission || [];
    const canRead = (id?: number) =>
      perms.some((p) => p?.p_id == id && p?.read_permission == 1);

    const items: SearchItem[] = [];
    const seen = new Set<string>();
    const push = (item: Menu, group: string) => {
      if (!item.pathname) return;
      const key = `${item.pathname}|${item.title}`;
      if (seen.has(key)) return;
      seen.add(key);
      items.push({
        title: item.title,
        group,
        pathname: item.pathname,
        icon: item.icon,
      });
    };

    // Only pages whose id is in role_permission with read_permission 1.
    const walk = (entries: Array<Menu | "divider">, group: string) => {
      entries.forEach((entry) => {
        if (typeof entry === "string") return;
        if (entry.subMenu) walk(entry.subMenu, entry.title);
        else if (entry.id !== undefined && canRead(entry.id)) push(entry, group);
      });
    };
    walk(menu, "Main");

    return items;
  }, [menu, userdata]);
}

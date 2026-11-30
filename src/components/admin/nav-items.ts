import {
  ClipboardList,
  Home,
  MessageCircle,
  MessagesSquare,
  Settings,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon };

/** Menu lateral do painel (Etapa 1). */
export const navItems: NavItem[] = [
  { href: "/admin", label: "Início", icon: Home },
  { href: "/admin/cardapio", label: "Cardápio", icon: UtensilsCrossed },
  { href: "/admin/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/admin/feedbacks", label: "Feedbacks", icon: MessagesSquare },
  { href: "/admin/chatbot", label: "Chatbot", icon: MessageCircle },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

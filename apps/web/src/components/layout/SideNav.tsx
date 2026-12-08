"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import MeetingRoomOutlinedIcon from "@mui/icons-material/MeetingRoomOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import AddIcon from "@mui/icons-material/Add";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { Logo } from "./Logo";
import { DEFAULT_AVATAR_ID, initialsFromName } from "@/lib/user/avatars";
import { getUserProfile, type UserProfile } from "@/lib/user/profile";
import { UserAvatar } from "@/components/user/UserAvatar";
import { ProfileEditor } from "@/components/user/ProfileEditor";

export type ShellView =
  | "home"
  | "stanze"
  | "taccuino"
  | "riflessioni"
  | "manifesto"
  | "come-funziona"
  | "privacy";

const navItems: { id: ShellView; label: string; icon: typeof HomeOutlinedIcon }[] = [
  { id: "home", label: "Home", icon: HomeOutlinedIcon },
  { id: "stanze", label: "Stanze", icon: MeetingRoomOutlinedIcon },
  { id: "taccuino", label: "Il mio taccuino", icon: MenuBookOutlinedIcon },
  { id: "riflessioni", label: "Riflessioni", icon: ChatBubbleOutlineOutlinedIcon }
];

const infoItems: { id: ShellView; label: string; icon: typeof HomeOutlinedIcon }[] = [
  { id: "manifesto", label: "Manifesto", icon: ArticleOutlinedIcon },
  { id: "come-funziona", label: "Come funziona", icon: InfoOutlinedIcon },
  { id: "privacy", label: "Privacy", icon: ShieldOutlinedIcon }
];

type NavItem = { id: ShellView; label: string; icon: typeof HomeOutlinedIcon };

function NavItemButton({
  item,
  isActive,
  onNavigate
}: {
  item: NavItem;
  isActive: boolean;
  onNavigate: (view: ShellView) => void;
}) {
  const Icon = item.icon;
  return (
    <Box
      component="button"
      type="button"
      onClick={() => onNavigate(item.id)}
      aria-current={isActive ? "page" : undefined}
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        px: 1.75,
        py: 1.1,
        borderRadius: "12px",
        textDecoration: "none",
        color: isActive ? "#ffffff" : "text.primary",
        bgcolor: isActive ? "#1c1917" : "transparent",
        fontSize: "0.95rem",
        fontWeight: isActive ? 600 : 500,
        cursor: "pointer",
        border: "none",
        textAlign: "left",
        transition: "background .15s ease",
        "&:hover": { bgcolor: isActive ? "#1c1917" : "rgba(28,25,23,0.06)" }
      }}
    >
      <Icon fontSize="small" />
      {item.label}
    </Box>
  );
}

type SideNavProps = {
  active: ShellView;
  onNavigate: (view: ShellView) => void;
  onCompose: () => void;
};

export function SideNav({ active, onNavigate, onCompose }: SideNavProps) {
  const [profile, setProfile] = useState<UserProfile>({ name: "", avatar: DEFAULT_AVATAR_ID });
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    const loadProfile = () => setProfile(getUserProfile());
    loadProfile();
    window.addEventListener("profileUpdated", loadProfile);
    return () => window.removeEventListener("profileUpdated", loadProfile);
  }, []);

  const handleProfileSave = (newProfile: UserProfile) => {
    setProfile(newProfile);
    window.dispatchEvent(new Event("profileUpdated"));
  };

  return (
    <>
      <Box
        component="nav"
        sx={{ display: "flex", flexDirection: "column", gap: 2.5, position: { md: "sticky" }, top: 20 }}
      >
        <Box>
          <ButtonBase
            onClick={() => onNavigate("home")}
            aria-label="Torna alla home"
            sx={{ borderRadius: 2, justifyContent: "flex-start", textAlign: "left" }}
          >
            <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
              <Logo size={36} />
              <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}>
                Lineografo
              </Typography>
            </Stack>
          </ButtonBase>
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
            Ogni segno è di una mano.
          </Typography>
        </Box>

        <Stack spacing={0.5}>
          {navItems.map((item) => (
            <NavItemButton
              key={item.id}
              item={item}
              isActive={active === item.id}
              onNavigate={onNavigate}
            />
          ))}
        </Stack>

        <Button
          onClick={onCompose}
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          size="large"
          sx={{ justifyContent: "center", mt: 0.5 }}
        >
          Nuovo disegno
        </Button>

        <Divider sx={{ mt: 0.5 }} />

        <Stack spacing={0.5}>
          {infoItems.map((item) => (
            <NavItemButton
              key={item.id}
              item={item}
              isActive={active === item.id}
              onNavigate={onNavigate}
            />
          ))}
        </Stack>

        <ButtonBase
          onClick={() => setShowEditor(true)}
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.25,
            px: 1.5,
            py: 0.9,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "action.hover",
            textAlign: "left",
            transition: "background .2s"
          }}
        >
          <UserAvatar
            avatar={profile.avatar}
            avatarStrokes={profile.avatarStrokes}
            fallback={initialsFromName(profile.name)}
            size={34}
          />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="caption" sx={{ display: "block", lineHeight: 1.2, fontWeight: 600 }}>
              {profile.name || "Anonimo"}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", lineHeight: 1.2 }}>
              Modifica profilo
            </Typography>
          </Box>
        </ButtonBase>
      </Box>

      {showEditor && <ProfileEditor onClose={() => setShowEditor(false)} onSave={handleProfileSave} />}
    </>
  );
}

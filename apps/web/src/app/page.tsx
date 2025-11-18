"use client";

import { StudioBox } from "@/components/canvas/StudioBox";
import { SharePanel } from "@/components/share/SharePanel";
import { NavBar } from "@/components/layout/NavBar";
import { RoomSidebar } from "@/components/rooms/RoomSidebar";
import { HomeFeedGate } from "@/components/landing/HomeFeedGate";

export default function HomePage() {
  return (
    <main>
      <NavBar />
      <div className="main-layout">
        <RoomSidebar />
        <div className="feed-center">
          <HomeFeedGate />
        </div>
        <div className="studio-fixed">
          <StudioBox />
          <SharePanel />
        </div>
      </div>
    </main>
  );
}

import { FastifyInstance } from "fastify";

interface Room {
  id: string;
  name?: string;
  color?: string;
  icon?: unknown; // Strokes per l'icona
  createdAt: number;
  participants: Set<string>;
  feedItems: unknown[];
  reactions: unknown[];
  lastActiveAt: number;
  lastEmptyAt?: number;
}

// In-memory store per le stanze
const rooms = new Map<string, Room>();

// Cleanup automatico: rimuove stanze vuote dopo inattività prolungata
setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of rooms.entries()) {
    if (room.participants.size === 0 && room.lastEmptyAt && now - room.lastEmptyAt > 5 * 60 * 1000) {
      rooms.delete(roomId);
      console.log(`🗑️  Stanza ${roomId} eliminata dopo inattività prolungata`);
    }
  }
}, 30000);

export async function roomsRoute(app: FastifyInstance) {
  // Crea una nuova stanza
  app.post("/api/rooms/create", async (request, reply) => {
    const body = request.body as { name?: string; color?: string; icon?: unknown };
    const roomId = crypto.randomUUID();
    const room: Room = {
      id: roomId,
      name: body.name,
      color: body.color,
      icon: body.icon,
      createdAt: Date.now(),
      participants: new Set(),
      feedItems: [],
      reactions: [],
      lastActiveAt: Date.now(),
      lastEmptyAt: Date.now()
    };
    rooms.set(roomId, room);
    console.log(`✨ Stanza ${roomId} creata: ${body.name || "Senza nome"}`);
    return reply.status(201).send({ roomId });
  });
  
  // Lista tutte le stanze (per il sidebar)
  app.get("/api/rooms", async (request, reply) => {
    const roomsList = Array.from(rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      color: room.color,
      icon: room.icon,
      createdAt: room.createdAt,
      participants: room.participants.size,
      feedItemsCount: room.feedItems.length
    }));
    return reply.send({ rooms: roomsList });
  });

  // Ottieni informazioni su una stanza
  app.get("/api/rooms/:roomId", async (request, reply) => {
    const { roomId } = request.params as { roomId: string };
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    return reply.send({
      roomId: room.id,
      name: room.name,
      color: room.color,
      icon: room.icon,
      createdAt: room.createdAt,
      participants: room.participants.size,
      feedItemsCount: room.feedItems.length,
      reactionsCount: room.reactions.length
    });
  });

  // Entra in una stanza
  app.post("/api/rooms/:roomId/join", async (request, reply) => {
    const { roomId } = request.params as { roomId: string };
    const body = request.body as { sessionId?: string } | undefined;
    const existingSessionId = body?.sessionId;
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    
    // Se c'è un sessionId esistente e l'utente è già nella stanza, restituisci lo stesso sessionId
    if (existingSessionId && room.participants.has(existingSessionId)) {
      room.lastActiveAt = Date.now();
      room.lastEmptyAt = undefined;
      return reply.send({
        sessionId: existingSessionId,
        participants: room.participants.size
      });
    }
    
    // Se c'è un sessionId ma l'utente NON è nella stanza, potrebbe essere un rientro
    if (existingSessionId) {
      room.participants.delete(existingSessionId);
    }
    
    // Genera un nuovo ID sessione e aggiungilo
    const sessionId = crypto.randomUUID();
    room.participants.add(sessionId);
    room.lastActiveAt = Date.now();
    room.lastEmptyAt = undefined;
    console.log(`👋 Utente ${sessionId.substring(0, 8)} entrato in stanza ${roomId} (${room.participants.size} partecipanti)`);
    
    return reply.send({
      sessionId,
      participants: room.participants.size
    });
  });

  // Esci da una stanza
  app.post("/api/rooms/:roomId/leave", async (request, reply) => {
    try {
      const { roomId } = request.params as { roomId: string };
      const body = request.body as { sessionId?: string } | undefined;
      const sessionId = body?.sessionId;
      const room = rooms.get(roomId);
      
      if (!room) {
        return reply.status(404).send({ error: "room_not_found" });
      }
      
      if (sessionId) {
        room.participants.delete(sessionId);
        console.log(`👋 Utente ${sessionId.substring(0, 8)} uscito da stanza ${roomId} (${room.participants.size} partecipanti rimanenti)`);
      } else {
        // Se non c'è sessionId, rimuovi un partecipante arbitrario (fallback)
        if (room.participants.size > 0) {
          const firstParticipant = room.participants.values().next().value;
          if (firstParticipant) {
            room.participants.delete(firstParticipant);
            console.log(`👋 Partecipante rimosso da stanza ${roomId} (${room.participants.size} partecipanti rimanenti)`);
          }
        }
      }
      
      if (room.participants.size === 0) {
        room.lastEmptyAt = Date.now();
      } else {
        room.lastActiveAt = Date.now();
      }
      
      return reply.send({ participants: room.participants.size });
    } catch (error) {
      console.error("Error in leave endpoint:", error);
      return reply.status(500).send({ error: "internal_server_error" });
    }
  });

  // Ottieni feed di una stanza
  app.get("/api/rooms/:roomId/feed", async (request, reply) => {
    const { roomId } = request.params as { roomId: string };
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    return reply.send({
      items: room.feedItems,
      reactions: room.reactions
    });
  });

  // Aggiungi item al feed di una stanza
  app.post("/api/rooms/:roomId/feed", async (request, reply) => {
    const { roomId } = request.params as { roomId: string };
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    
    const item = request.body as Record<string, unknown>;
    room.feedItems.push({
      ...item,
      id: (item as { id?: string }).id || crypto.randomUUID(),
      createdAt: Date.now()
    });
    room.lastActiveAt = Date.now();
    room.lastEmptyAt = undefined;
    
    return reply.status(201).send({ success: true });
  });

  // Elimina un item del feed
  app.delete("/api/rooms/:roomId/feed/:itemId", async (request, reply) => {
    const { roomId, itemId } = request.params as { roomId: string; itemId: string };
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    const originalLength = room.feedItems.length;
    room.feedItems = room.feedItems.filter((item: any) => item.id !== itemId);
    if (room.feedItems.length === originalLength) {
      return reply.status(404).send({ error: "item_not_found" });
    }
    return reply.send({ success: true });
  });

  // Aggiungi reazione al feed di una stanza
  app.post("/api/rooms/:roomId/reactions", async (request, reply) => {
    const { roomId } = request.params as { roomId: string };
    const room = rooms.get(roomId);
    if (!room) {
      return reply.status(404).send({ error: "room_not_found" });
    }
    
    const reaction = request.body as Record<string, unknown>;
    room.reactions.push({
      ...reaction,
      id: (reaction as { id?: string }).id || crypto.randomUUID(),
      createdAt: Date.now()
    });
    room.lastActiveAt = Date.now();
    room.lastEmptyAt = undefined;
    
    return reply.status(201).send({ success: true });
  });
}


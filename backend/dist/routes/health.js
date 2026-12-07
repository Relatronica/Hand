export async function healthRoute(app) {
    app.get("/api/health", async () => ({
        status: "ok",
        service: "hand-backend",
        timestamp: Date.now()
    }));
}

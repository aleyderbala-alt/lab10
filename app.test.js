const request = require("supertest");
const app = require("./app");

test("GET /api/health returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
});


test("Frontend can call the API using CORS", async () => {
    const origin = process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(",")[0].trim().replace(/\/+$/, "")
        : "http://localhost:5173";
    const res = await request(app).options("/api/todos")
        .set("Origin", origin)
        .set("Access-Control-Request-Method", "POST");
    expect(res.statusCode).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe(origin);
});

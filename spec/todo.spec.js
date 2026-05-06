const request = require("supertest");

const app = require("..");
const { clearDatabase } = require("../db.connection");

describe("todo routes:", () => {
  const testAgent = request(app);
  afterEach(async () => {
    await clearDatabase();
  });
  it("(GET /api/todo) should respond with todos=[]", async () => {
    let res = await testAgent.get("/api/todo");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveSize(0);
  });
  it("(POST /api/todo) with no auth should respond with 'login first'", async () => {
    let res = await testAgent.post("/api/todo").send({title:"eat breakfast"})
    expect(res.status).toBe(401);
    expect(res.body.message).toMatch(/login first/i);
  });
  it("(POST /api/todo) should respond with the new todo", async () => {
     let newUser = { name: "ali", email: "ali@test.com", password: "123456" };
     await testAgent.post("/api/user/signup").send(newUser);
    let resLogin= await testAgent.post("/api/user/login").send(newUser);
    let token=resLogin.body.data

    let res = await testAgent.post("/api/todo").send({title:"eat breakfast"}).set({authorization:token})
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe("eat breakfast");
  });

  // ========= Lab ========
  it("(PATCH /todo) with id and title: should respond with status 200 and the new todo", async () => {
      let newUser = { name: "ali", email: "ali@test.com", password: "123456" };

      await testAgent.post("/api/user/signup").send(newUser);
      let resLogin = await testAgent.post("/api/user/login").send(newUser);
      let token = resLogin.body.data;

      let resTodo = await testAgent.post("/api/todo").set({ authorization: token }).send({ title: "old title" });
      let todoId = resTodo.body.data._id;

      let res = await testAgent.patch("/api/todo/" + todoId) .set({ authorization: token }).send({ title: "new title" });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("new title");
      expect(res.body.data._id).toBe(todoId);
    });


    it("(GET /api/todo/user): should respond with the user's all todos", async () => {
      let newUser = { name: "ali", email: "ali@test.com", password: "123456" };

      await testAgent.post("/api/user/signup").send(newUser);
      let resLogin = await testAgent.post("/api/user/login").send(newUser);
      let token = resLogin.body.data;

      await testAgent.post("/api/todo").set({ authorization: token }).send({ title: "todo1" });
      await testAgent.post("/api/todo").set({ authorization: token }).send({ title: "todo2" });

      let res = await testAgent.get("/api/todo/user").set({ authorization: token });

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
    });


    it("(GET /api/todo/user): for a user hasn't any todo, should respond with status 200 and a message", async () => {
      let newUser = { name: "ali", email: "ali@test.com", password: "123456" };

      await testAgent.post("/api/user/signup").send(newUser);
      let resLogin = await testAgent.post("/api/user/login").send(newUser);
      let token = resLogin.body.data;

      let res = await testAgent.get("/api/todo/user").set({ authorization: token });

      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/Couldn't find any todos for this user/i);
    });
});

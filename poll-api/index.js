const express = require("express");
const redis = require("redis");
const yaml = require("js-yaml");
const fs = require("fs");

const app = express();
app.use(express.json());

// Load config from file (ConfigMap hot reload)
function loadConfig() {
  try {
    const yamlString = fs.readFileSync(
      `${process.env.CONFIG_PATH}/app.yaml`,
      "utf8",
    );
    const jsObject = yaml.load(yamlString);
    return jsObject
  } catch {
    return {
      "error": "no-config"
    };
  }
}

const client = redis.createClient({
  url: `redis://default:${process.env.REDIS_PASSWORD}@${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
});

client.connect();

app.get("/api/config", (req, res) => {
  res.json(loadConfig());
});

app.post("/api/vote/:option", async (req, res) => {
  const option = req.params.option;
  await client.incr(option);
  res.json({ message: "voted", option });
});

app.get("/api/results", async (req, res) => {
  const config = loadConfig();
  const { option } = config;
  try{
    const keys = Object.keys(option).map((k) => k);
    const values = await Promise.all(keys.map((k) => client.get(k) ));
    const result = keys.reduce(
      (prev, cur, i) => ({ ...prev, [cur]: Number(values[i]) }),
      {},
    );
    res.json(result);
  }catch(err){
    console.log(err)
    res.sendStatus(500)
  }
  
});

app.get("/api/info", (req, res) => {
  res.json({
    pod: process.env.POD_NAME,
    node: process.env.NODE_NAME,
    namespace: process.env.POD_NAMESPACE,
  });
});

app.listen(3000, () => console.log("Poll API running"));

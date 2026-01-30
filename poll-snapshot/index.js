import redis from "redis";
import yaml from  "js-yaml";
import fs from "fs";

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

async function saveToFile(result) {
  try {
    const isodate = new Date().toISOString();
    const content = JSON.stringify(
      {
        time: isodate,
        data: { ...result },
      },
      null,
      2,
    );
    fs.writeFileSync(`${process.env.DATA_PATH}/${isodate}.json`, content);
  } catch (err) {
    throw Error("Failed to save file");
  }
};

async function run() {
  const client = redis.createClient({
    url: `redis://default:${process.env.REDIS_PASSWORD}@${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`,
  });

  await client.connect();

  const config = loadConfig();
  console.log("Config Loaded")
  const { option } = config;
  console.log(config);
  console.log(option);
  try {
    console.log("Snapping data...");
    const keys = Object.keys(option).map((k) => k);
    const values = await Promise.all(keys.map((k) => client.get(k)));
    const result = keys.reduce(
      (prev, cur, i) => ({ ...prev, [cur]: Number(values[i]) }),
      {},
    );
    await saveToFile(result);
    console.log("Snapping data Done!");
  } catch (err) {
    throw Error(err)
  } finally {
    await client.quit();
  }
  
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { setup, triangle } from "./productionFixture.mjs";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
export const chair = "Art/Environment/Daves_Deckchair_V",
  wall = "Art/Environment/Boundaries/Wall_2.11.1_V2";
export async function sandbox() {
  const t = await setup();
  const file = (p) => path.join(t.temp, p);
  const write = (p, b) => {
    fs.mkdirSync(path.dirname(file(p)), { recursive: true });
    fs.writeFileSync(file(p), b);
  };
  for (const dir of ["Campsite", "Vehicles"])
    fs.mkdirSync(file("Art/Environment/" + dir));
  for (const [i, dir] of [chair + 1, chair + 2, wall].entries()) {
    const original = path.resolve("..", i === 2 ? wall : chair + 1);
    for (const img of ["front", "back", "left", "right"]) {
      const b = fs.readFileSync(path.join(original, "Tripo", img + ".png"));
      write(dir + "/Tripo/" + img + ".png", b);
      if (img === "front") write(dir + "/Screenshots/Scene.png", b);
    }
    const image = fs.readFileSync(
      path.join(
        original,
        "Design",
        i === 2 ? "wall_stone_straight_a_concept.png" : "Chair.png",
      ),
    );
    write(
      dir + "/Design/Concept.png",
      i === 1 ? await sharp(image).flop().png().toBuffer() : image,
    );
    write(dir + "/CODEX.md", "Fixture instructions");
    write(dir + "/Source/Chair.glb", triangle());
    write(dir + "/Blender/Chair.blend", "Fixture source only");
  }
  const preview = async (params) => {
    const r = await t.post("art/manage", params);
    if (!r.ok) throw Error(await r.text());
    return r.json();
  };
  const apply = async (params) => {
    const plan = await preview(params);
    return preview({ ...params, review: plan.review, confirmed: true });
  };
  return { ...t, file, write, preview, apply };
}

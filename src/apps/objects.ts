import type { ObjectData } from "../os";
import assetsObserved from "../mock/assets-observed.json";
import assets from "../mock/objects-assets.json";
import findings from "../mock/objects-findings.json";
import risks from "../mock/objects-risks.json";
import decisions from "../mock/objects-decisions.json";

/** Resolves "<objectType>/<objectId>" to that object's data (mock for now). */
const objects: Record<string, Record<string, ObjectData>> = {
  "asset-group": { "assets-observed": assetsObserved },
  asset: assets,
  finding: findings,
  risk: risks,
  decision: decisions,
};

export const getObjectData = (objectType?: string, objectId?: string): ObjectData | undefined =>
  objectType && objectId ? objects[objectType]?.[objectId] : undefined;

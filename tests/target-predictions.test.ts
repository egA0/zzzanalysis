import { expect, it } from "vitest";
import { availableAt, initialData } from "../src/domain/data";
import {
  currentVersion,
  currentVersionStart,
  futureVersionProjections,
  targetDateForSelection,
} from "../src/data/version-resources";
import {
  futureVersionList,
  targetCatalog,
  targetPredictions,
  predictionLabel,
} from "../src/data/target-predictions";

it("已实装角色有最多三个复刻候选版本", () => {
  const data = initialData();
  const predictions = targetPredictions(data, "艾莲", "agent", 3, "2026-09-18");
  expect(predictions).toHaveLength(3);
  expect(predictions[0]?.kind).toBe("rerun");
  expect(predictions.every((item) => item.probability > 0)).toBe(true);
});

it("官方全名与卡池简称共用一条登场记录", () => {
  const data = initialData();
  const entry = targetCatalog(data, "2026-09-18").find(
    (item) => item.name === "赛维里安",
  );
  expect(entry?.status).toBe("announced");
  expect(
    targetPredictions(data, "赛维里安·洛威尔", "agent", 1, "2026-09-18")[0]
      ?.kind,
  ).toBe("debut");
});

it("3.4 的全版本档期在预告、开放和截止当天都优先于复刻预测", () => {
  const data = initialData();
  for (const date of ["2026-12-01", "2026-12-02", "2026-12-20", "2027-01-12"]) {
    for (const name of ["挽昼", "知更鸟", "蜃炎梦火", "星韵流彩"]) {
      const channel = ["挽昼", "知更鸟"].includes(name) ? "agent" : "engine";
      const [slot] = targetPredictions(data, name, channel, 1, date);
      expect(slot?.banner?.end).toBe("2027-01-12");
      expect(predictionLabel(slot!)).toBe("3.4 全版本 · 官方档期");
    }
  }
  expect(
    targetPredictions(data, "挽昼", "agent", 1, "2027-01-13")[0]?.banner,
  ).toBeUndefined();
});

it("未来版本会进入目标版本选项", () => {
  const data = initialData();
  expect(futureVersionList(data).slice(0, 3)).toEqual(
    futureVersionProjections(data, 3).map((p) => p.version),
  );
  expect(futureVersionList(data)).toContain("4.0");
});

it("版本资源预测会按目标日期累计", () => {
  const data = initialData();
  data.settings.includeEstimates = true;
  const phaseTwoDate = targetDateForSelection(data, currentVersion, 2);
  expect(availableAt(data, phaseTwoDate)).toBeGreaterThan(
    availableAt(data, currentVersionStart),
  );
});

import { describe, expect, it } from "vitest";
import {
  diffStrings,
  findHardcodedStrings,
  findMissingDictionaryKeys,
} from "../../scripts/i18n-untranslated-strings.mjs";

describe("findHardcodedStrings", () => {
  it("reports visible text and skips translated text and identifiers", () => {
    const source = [
      "const view = (",
      '  <Row label="Agent options" className="px-2 flex" icon="Check">',
      "    Rename machine",
      '    {busy ? "Saving now" : t`Save`}',
      '    <Input aria-label={`Rename ${name}`} placeholder={t`Name`} type="text" />',
      "  </Row>",
      ");",
      'toast.error("Could not save");',
    ].join("\n");
    expect(findHardcodedStrings("view.tsx", source)).toEqual([
      "Agent options",
      "Could not save",
      "Rename machine",
      "Rename {}",
      "Saving now",
    ]);
  });
});

describe("diffStrings", () => {
  it("counts repeated strings and ignores ones that were translated", () => {
    expect(diffStrings(["Open", "Close"], ["Open", "Open"])).toEqual(["Open"]);
  });
});

describe("findMissingDictionaryKeys", () => {
  it("lists dictionary lookups without Russian text", () => {
    expect(
      findMissingDictionaryKeys(
        'const russian = { Rename: "Переименовать", "New section": "Новый раздел" };',
        [
          {
            path: "a.tsx",
            text: 't("Rename"); t("New section"); t("Archive");',
          },
        ],
      ),
    ).toEqual(["Archive"]);
  });
});

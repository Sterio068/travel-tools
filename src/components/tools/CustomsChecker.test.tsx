import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FaqSection } from "@/components/seo/FaqSection";
import { TOOL_FAQS } from "@/data/tool-faqs";
import CustomsChecker from "./CustomsChecker";

const article = readFileSync(
  new URL("../../content/articles/taiwan-customs-rules.mdx", import.meta.url),
  "utf8",
);

describe("Taiwan inbound customs thresholds", () => {
  it("renders the current inbound thresholds with inclusive exemptions and strict declaration boundaries", () => {
    const html = renderToStaticMarkup(<CustomsChecker />);
    expect(html).toContain("USD 10,000 以下免申報");
    expect(html).toContain("外幣現金合計超過等值 USD 10,000");
    expect(html).toContain("TWD 35,000 以下免稅");
    expect(html).toContain("完稅價格合計超過 TWD 35,000");
    expect(html).toContain("年滿 18 歲，自用酒類 1.5 公升");
    expect(html).toContain("超過 1.5 公升須走紅線申報");
    expect(html).toContain("年滿 20 歲才可攜帶菸品");
    expect(html).toContain("並非攜帶上限");
    expect(html).not.toContain("每人可攜帶等值 USD 20,000");
    expect(html).not.toContain("TWD 20,000");
    expect(html).not.toContain("等值 USD 10,000 以上");
    expect(html).toContain("臺北關紅線申報清單");
  });

  it("keeps the visible FAQ and FAQPage JSON-LD aligned", () => {
    const faqs = TOOL_FAQS.customs;
    const html = renderToStaticMarkup(<FaqSection faqs={faqs} />);
    const script = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(script).not.toBeNull();
    const schema = JSON.parse(script![1]);
    expect(schema["@type"]).toBe("FAQPage");
    expect(schema.mainEntity).toHaveLength(faqs.length);
    for (const [index, faq] of faqs.entries()) {
      expect(html).toContain(faq.question);
      expect(html).toContain(faq.answer);
      expect(schema.mainEntity[index].acceptedAnswer.text).toBe(faq.answer);
    }
    expect(html).toContain("超過等值 USD 10,000");
    expect(html).toContain("新台幣 35,000 元以下免稅");
    expect(html).toContain("年滿 18 歲旅客，自用酒類 1.5 公升");
    expect(html).toContain("年滿 20 歲旅客");
    expect(html).not.toContain("酒類 1 公升（不限瓶數）");
  });

  it("uses the same thresholds and age distinction in the guide", () => {
    expect(article).toContain("TWD 35,000 以下");
    expect(article).toContain("超過 TWD 35,000");
    expect(article).toContain("等值 USD 10,000 以下免申報");
    expect(article).toContain("年滿 **18 歲**旅客自用酒類 **1.5 公升**");
    expect(article).toContain("年滿 **20 歲**旅客");
    expect(article).not.toContain("TWD 640,000");
    expect(article).not.toContain("酒類 **1 公升**");
  });
});

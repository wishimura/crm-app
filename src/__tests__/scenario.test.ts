import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock, resetStore } from "./prisma-mock";

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

const customersRoute = await import("@/app/api/customers/route");
const customerDetailRoute = await import("@/app/api/customers/[id]/route");
const interactionsRoute = await import("@/app/api/interactions/route");

function makeRequest(url: string, options?: RequestInit) {
  return new Request(url, options) as any;
}

describe("CRM Scenario: 顧客登録から対応履歴閲覧までの一連の流れ", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("完全なシナリオ: 顧客登録→一覧表示→詳細表示→編集→履歴追加→履歴確認", async () => {
    // Step 1: 顧客を新規登録
    const createRes = await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "株式会社テスト",
          phone: "03-1234-5678",
          email: "contact@test.co.jp",
          memo: "初回問い合わせ",
        }),
      })
    );
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.id).toBeDefined();
    const customerId = created.id;

    // Step 2: 顧客一覧に表示される
    const listRes = await customersRoute.GET(
      makeRequest("http://localhost/api/customers")
    );
    const list = await listRes.json();
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("株式会社テスト");
    expect(list[0].phone).toBe("03-1234-5678");
    expect(list[0].email).toBe("contact@test.co.jp");

    // Step 3: 顧客詳細を取得
    const detailRes = await customerDetailRoute.GET(
      makeRequest(`http://localhost/api/customers/${customerId}`),
      { params: Promise.resolve({ id: customerId }) }
    );
    expect(detailRes.status).toBe(200);
    const detail = await detailRes.json();
    expect(detail.name).toBe("株式会社テスト");
    expect(detail.memo).toBe("初回問い合わせ");
    expect(detail.interactions).toHaveLength(0);

    // Step 4: 顧客情報を編集
    const updateRes = await customerDetailRoute.PUT(
      makeRequest(`http://localhost/api/customers/${customerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "株式会社テスト（更新済）",
          phone: "03-1234-5678",
          email: "updated@test.co.jp",
          memo: "VIP顧客",
        }),
      }),
      { params: Promise.resolve({ id: customerId }) }
    );
    expect(updateRes.status).toBe(200);
    const updated = await updateRes.json();
    expect(updated.name).toBe("株式会社テスト（更新済）");
    expect(updated.email).toBe("updated@test.co.jp");

    // Step 5: 対応履歴を追加
    const interaction1Res = await interactionsRoute.POST(
      makeRequest("http://localhost/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          date: "2026-04-01",
          content: "初回電話対応。見積もり依頼を受ける。",
          staffName: "田中",
        }),
      })
    );
    expect(interaction1Res.status).toBe(201);

    const interaction2Res = await interactionsRoute.POST(
      makeRequest("http://localhost/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          date: "2026-04-05",
          content: "見積もり送付済み。来週フォロー予定。",
          staffName: "佐藤",
        }),
      })
    );
    expect(interaction2Res.status).toBe(201);

    // Step 6: 対応履歴を確認（新しい順で返る）
    const historyRes = await interactionsRoute.GET(
      makeRequest(
        `http://localhost/api/interactions?customer_id=${customerId}`
      )
    );
    const history = await historyRes.json();
    expect(history).toHaveLength(2);
    // Most recent first
    expect(history[0].content).toContain("見積もり送付");
    expect(history[0].staffName).toBe("佐藤");
    expect(history[1].content).toContain("初回電話");
    expect(history[1].staffName).toBe("田中");

    // Step 7: 顧客詳細でも履歴が見える
    const finalDetailRes = await customerDetailRoute.GET(
      makeRequest(`http://localhost/api/customers/${customerId}`),
      { params: Promise.resolve({ id: customerId }) }
    );
    const finalDetail = await finalDetailRes.json();
    expect(finalDetail.name).toBe("株式会社テスト（更新済）");
    expect(finalDetail.interactions).toHaveLength(2);
  });
});

describe("CRM Scenario: 検索機能", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("名前で顧客を検索できる", async () => {
    // 3社を登録
    await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "株式会社ABC" }),
      })
    );
    await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "合同会社XYZ" }),
      })
    );
    await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "ABCコンサルティング" }),
      })
    );

    // 全件取得
    const allRes = await customersRoute.GET(
      makeRequest("http://localhost/api/customers")
    );
    const all = await allRes.json();
    expect(all).toHaveLength(3);

    // "ABC"で検索
    const searchRes = await customersRoute.GET(
      makeRequest("http://localhost/api/customers?search=ABC")
    );
    const searched = await searchRes.json();
    expect(searched).toHaveLength(2);
    expect(searched.every((c: any) => c.name.includes("ABC"))).toBe(true);

    // 存在しないキーワードで検索
    const emptyRes = await customersRoute.GET(
      makeRequest("http://localhost/api/customers?search=NONEXIST")
    );
    const empty = await emptyRes.json();
    expect(empty).toHaveLength(0);
  });
});

describe("CRM Scenario: バリデーションエラー", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("不正なデータでの登録がすべて適切にリジェクトされる", async () => {
    // 名前なしで登録
    const res1 = await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
    );
    expect(res1.status).toBe(400);

    // 空の名前で登録
    const res2 = await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "" }),
      })
    );
    expect(res2.status).toBe(400);

    // 対応履歴: customerId なし
    const res3 = await interactionsRoute.POST(
      makeRequest("http://localhost/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: "テスト", staffName: "田中" }),
      })
    );
    expect(res3.status).toBe(400);

    // 対応履歴: content なし
    const res4 = await interactionsRoute.POST(
      makeRequest("http://localhost/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: "id", staffName: "田中" }),
      })
    );
    expect(res4.status).toBe(400);

    // 対応履歴: staffName なし
    const res5 = await interactionsRoute.POST(
      makeRequest("http://localhost/api/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId: "id", content: "テスト" }),
      })
    );
    expect(res5.status).toBe(400);

    // 対応履歴取得: customer_id なし
    const res6 = await interactionsRoute.GET(
      makeRequest("http://localhost/api/interactions")
    );
    expect(res6.status).toBe(400);
  });
});

describe("CRM Scenario: エラーハンドリング", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("存在しない顧客IDで404が返る", async () => {
    const res = await customerDetailRoute.GET(
      makeRequest("http://localhost/api/customers/nonexistent"),
      { params: Promise.resolve({ id: "nonexistent" }) }
    );
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.error).toBeDefined();
  });

  it("APIレスポンスは常に有効なJSONを返す", async () => {
    // 成功ケース
    const successRes = await customersRoute.GET(
      makeRequest("http://localhost/api/customers")
    );
    expect(successRes.headers.get("content-type")).toContain("application/json");
    const successData = await successRes.json();
    expect(successData).toBeDefined();

    // エラーケース
    const errorRes = await customersRoute.POST(
      makeRequest("http://localhost/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
    );
    expect(errorRes.headers.get("content-type")).toContain("application/json");
    const errorData = await errorRes.json();
    expect(errorData.error).toBeDefined();
  });
});

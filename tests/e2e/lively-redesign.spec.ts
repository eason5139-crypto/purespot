import {test,expect} from "@playwright/test";

test("首頁分類能帶到商城，篩選、比較與手機導覽正常",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("region",{name:"本期活動"})).toBeVisible();
  await page.getByRole("link",{name:"兔兔 慢慢探索牠喜歡的生活。"}).click();
  await expect(page).toHaveURL(/species=RABBIT/,{timeout:20000});
  await expect(page.locator(".shop-pet-strip button[aria-pressed=true]")).toContainText("兔兔");
  await expect(page.locator(".catalog-card").first()).toBeVisible();
  for(const text of await page.locator(".catalog-card-kind").allTextContents())expect(text).toContain("兔兔");
  await page.getByRole("searchbox",{name:"搜尋商品"}).fill("不存在的商品abcxyz");
  await expect(page.locator(".shop-empty")).toBeVisible();
  await page.getByRole("button",{name:"重新挑選",exact:true}).click();
  await expect(page.locator(".catalog-card").first()).toBeVisible();
  await page.getByRole("button",{name:"加入規格比對",exact:true}).first().click();
  await page.getByRole("button",{name:"加入規格比對",exact:true}).first().click();
  await page.getByRole("button",{name:"並排比較",exact:true}).click();
  await expect(page.getByRole("heading",{name:"選物比較",exact:true})).toBeVisible();
  await expect(page.getByRole("dialog")).toContainText("原料／材質");
  await page.getByRole("button",{name:"關閉視窗",exact:true}).click();
  await page.getByRole("button",{name:"清空",exact:true}).click();
  for(const width of [320,390,820,1440]){
    await page.setViewportSize({width,height:900});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.setViewportSize({width:390,height:844});
  await page.getByRole("button",{name:"開啟網站選單"}).click();
  const nav=page.getByRole("navigation",{name:"行動版主要導覽"});
  await expect(nav.getByRole("link")).toHaveCount(5);
  await nav.getByRole("link",{name:/首頁/}).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("button",{name:"問問小P，開啟站內搜尋"}).click();
  await expect(page.getByRole("dialog",{name:"小P的搜尋本"})).toBeVisible();
  expect(errors).toEqual([]);
});

test("減少動態會跨頁保留並暫停首頁小P走動",async({page})=>{
  await page.goto("/");
  await page.getByRole("button",{name:"動態開啟",exact:true}).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion","reduced");
  await expect(page.getByRole("button",{name:"讓小P休息一下"})).toHaveCount(0);
  await page.goto("/shop");
  await expect(page.locator("html")).toHaveAttribute("data-motion","reduced");
  await page.getByRole("button",{name:"減少動態",exact:true}).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion","full");
});

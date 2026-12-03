// @vitest-environment happy-dom
import { expect, test } from "vite-plus/test";
import { pageToaster, toast } from "../ds1/1-root/toaster";

test("the page toaster does not render inside its own render when focus leaves a toast it moves", () => {
  const list = pageToaster()!.shadowRoot!.querySelector("ol")!;
  const insertBefore = list.insertBefore.bind(list);
  list.insertBefore = ((node: Node, before: Node | null) => {
    list.dispatchEvent(new Event("focusout"));
    return insertBefore(node, before);
  }) as typeof list.insertBefore;
  toast("First");
  expect(() => toast("Second")).not.toThrow();
  expect(Array.from(list.children, child => child.querySelector(".title")?.textContent)).toEqual(["Second", "First"]);
});

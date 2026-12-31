import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../index";

const saved = () => useAppStore.getState().guestWishlist;

describe("wishlist of a guest", () => {
  beforeEach(() => {
    useAppStore.setState({ user: null, guestWishlist: ["a", "b", "c"] });
  });

  it("adds at the end and removes", () => {
    useAppStore.getState().toggleWishlist("d");
    expect(saved()).toEqual(["a", "b", "c", "d"]);
    useAppStore.getState().toggleWishlist("b");
    expect(saved()).toEqual(["a", "c", "d"]);
  });

  it("puts a removed product back in its place, and never twice", () => {
    useAppStore.getState().toggleWishlist("b");
    useAppStore.getState().restoreToWishlist("b", 1);
    expect(saved()).toEqual(["a", "b", "c"]);
    useAppStore.getState().restoreToWishlist("b", 0);
    expect(saved()).toEqual(["a", "b", "c"]);
  });

  it("removes several at once", () => {
    useAppStore.getState().removeFromWishlist(["a", "c", "unknown"]);
    expect(saved()).toEqual(["b"]);
  });
});

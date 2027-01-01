import "./dom-setup";
import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { cleanup, render, screen } from "@testing-library/react";
import { GradientText } from "../src/registry/components/gradient-text";

afterEach(cleanup);

function motionPreference(reduced: boolean) {
  Object.defineProperty(window, "matchMedia", { configurable: true, value: (media: string) => ({
    matches: reduced, media, addEventListener() {}, removeEventListener() {},
  }) });
}

test("static gradient keeps both endpoint colors and readable, unclipped text", () => {
  motionPreference(false);
  render(<GradientText animated={false} fromColor="#ff0000" toColor="#0000ff">Gradient gy</GradientText>);
  const text = screen.getByText("Gradient gy");
  assert.equal(text.style.backgroundSize, "100% 100%");
  assert.equal(text.style.display, "inline-block");
  assert.equal(text.style.backgroundClip, "text");
  assert.equal(text.style.paddingBlock, "0.12em");
  assert.equal(text.style.backgroundImage, "linear-gradient(90deg, rgb(255, 0, 0), rgb(0, 0, 255))");
});

test("animated gradient spans both colors and scales along the selected direction", () => {
  motionPreference(false);
  const view = render(<GradientText direction="horizontal">Colors</GradientText>);
  const text = screen.getByText("Colors");
  assert.equal(text.style.backgroundSize, "200% 100%");
  assert.match(text.style.backgroundImage, /50%/);
  view.rerender(<GradientText direction="vertical">Colors</GradientText>);
  assert.equal(text.style.backgroundSize, "100% 200%");
  assert.match(text.style.backgroundImage, /180deg/);
  view.rerender(<GradientText direction="diagonal">Colors</GradientText>);
  assert.equal(text.style.backgroundSize, "200% 200%");
  assert.match(text.style.backgroundImage, /135deg/);
});

test("reduced motion displays a complete static gradient", () => {
  motionPreference(true);
  render(<GradientText>Still colors</GradientText>);
  const text = screen.getByText("Still colors");
  assert.equal(text.style.backgroundSize, "100% 100%");
  assert.doesNotMatch(text.style.backgroundImage, /50%/);
});

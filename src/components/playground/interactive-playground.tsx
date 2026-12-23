"use client";

import { Code2, Monitor, RotateCcw, Smartphone, Tablet, Maximize2, Minimize2 } from "lucide-react";
import { CopyButton } from "@/registry/components/copy-button";
import { useState } from "react";
import { CodePanel } from "@/components/site/code-panel";
import { ComponentPreview } from "@/components/previews/component-preview";
import { createInstallationCode, createUsageCode, getDefaultPlaygroundValues } from "@/lib/playground-code";
import type { PlaygroundValue, RegistryItem } from "@/lib/registry-schema";
import { ControlField } from "./control-field";

type PlaygroundTab = "preview" | "source";
type PreviewBackground = "dark" | "light" | "grid";
type PreviewViewport = "desktop" | "tablet" | "mobile";

const tabs: { id: PlaygroundTab; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "source", label: "Code" },
];

const viewportOptions: { id: PreviewViewport; label: string; icon: typeof Monitor }[] = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

interface InteractivePlaygroundProps {
  item: RegistryItem;
  sourceFiles: { target: string; code: string }[];
}

export function InteractivePlayground({ item, sourceFiles }: InteractivePlaygroundProps) {
  const [expanded, setExpanded] = useState(false);
  const installCommand = `node packages/cli/bin/reigns-ui.js add ${item.id}`;
  const [values, setValues] = useState(() => getDefaultPlaygroundValues(item));
  const [background, setBackground] = useState<PreviewBackground>(item.preview.defaultBackground);
  const [viewport, setViewport] = useState<PreviewViewport>(item.preview.defaultViewport);
  const [activeTab, setActiveTab] = useState<PlaygroundTab>("preview");
  const [actionCount, setActionCount] = useState(0);
  const [previewVersion, setPreviewVersion] = useState(0);

  function updateValue(name: string, value: PlaygroundValue) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function resetPlayground() {
    setValues(getDefaultPlaygroundValues(item));
    setBackground(item.preview.defaultBackground);
    setViewport(item.preview.defaultViewport);
    setActionCount(0);
    setPreviewVersion((version) => version + 1);
  }

  const activeCode = sourceFiles.map((file) => `// ${file.target}\n${file.code}`).join("\n\n");
  const sourceLabel = sourceFiles.length === 1
    ? sourceFiles[0].target
    : `${sourceFiles.length} source files`;

  return (
    <>
    <section aria-label={`${item.name} interactive playground`} className={`interactive-playground${expanded ? " playground-expanded" : ""}`} id="preview" onKeyDown={event => { if (event.key === "Escape") setExpanded(false); }}>
      <div className="component-preview-action-row">
      <div
        aria-label="Playground views"
        className="playground-tabs"
        onKeyDown={(event) => {
          const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
          const direction = event.key === "ArrowRight" || event.key === "ArrowDown"
            ? 1
            : event.key === "ArrowLeft" || event.key === "ArrowUp"
              ? -1
              : 0;
          if (direction === 0) return;
          event.preventDefault();
          const nextTab = tabs[(currentIndex + direction + tabs.length) % tabs.length];
          setActiveTab(nextTab.id);
          event.currentTarget.querySelector<HTMLButtonElement>(`#playground-tab-${nextTab.id}`)?.focus();
        }}
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            aria-controls="playground-tab-panel"
            aria-selected={activeTab === tab.id}
            className={activeTab === tab.id ? "playground-tab playground-tab-active" : "playground-tab"}
            id={`playground-tab-${tab.id}`}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            role="tab"
            tabIndex={activeTab === tab.id ? 0 : -1}
            type="button"
          >
            {tab.id === "source" && <Code2 aria-hidden="true" size={13} />}
            {tab.label}
          </button>
        ))}
      </div>
      <button type="button" className="component-expand-button" aria-label={expanded ? "Exit expanded preview" : "Expand preview"} aria-pressed={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
      <button type="button" className="component-expand-button" aria-label="Reset configuration" title="Reset configuration" onClick={resetPlayground}><RotateCcw size={16} /></button>
      <div className="component-inline-install"><code title={installCommand}>{installCommand}</code><CopyButton text={installCommand} label="Copy local install command" /></div>
      </div>

      <div
        aria-labelledby={`playground-tab-${activeTab}`}
        className="playground-tab-panel"
        id="playground-tab-panel"
        role="tabpanel"
        tabIndex={0}
      >
        {activeTab === "preview" ? (
          <>
            <div className="playground-workspace">
              <div className="playground-stage">
                <div className="canvas-toolbar">
                  {item.preview.responsive && (
                    <div aria-label="Preview size" className="viewport-options" role="group">
                      {viewportOptions.map(({ id, label, icon: Icon }) => (
                        <button
                          aria-label={`${label} preview`}
                          aria-pressed={viewport === id}
                          className={viewport === id ? "viewport-option viewport-option-active" : "viewport-option"}
                          key={id}
                          onClick={() => setViewport(id)}
                          title={`${label} preview`}
                          type="button"
                        >
                          <Icon aria-hidden="true" size={14} />
                        </button>
                      ))}
                    </div>
                  )}
                  <div aria-label="Preview background" className="background-options" role="group">
                    {item.preview.backgrounds.map((option) => (
                      <button
                        aria-pressed={background === option}
                        className={background === option ? "background-option background-option-active" : "background-option"}
                        key={option}
                        onClick={() => setBackground(option)}
                        type="button"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={`playground-canvas playground-canvas-${background}`}>
                  <div
                    aria-label={`${viewport} component preview`}
                    className={`playground-viewport playground-viewport-${viewport}`}
                  >
                    <ComponentPreview
                      key={previewVersion}
                      background={background}
                      item={item}
                      onAction={() => setActionCount((count) => count + 1)}
                      onControlChange={updateValue}
                      onValueChange={(value) => updateValue("defaultValue", value)}
                      values={values}
                    />
                  </div>
                </div>
                <p aria-live="polite" className="playground-status" role="status">
                  {actionCount > 0 ? `Action triggered ${actionCount} ${actionCount === 1 ? "time" : "times"}.` : "Component is interactive — try it out."}
                </p>
              </div>

              {item.playground.controls.length > 0 && <details className="component-configuration"><summary>Customize preview</summary><aside aria-label="Component configuration" className="playground-controls">
                <div className="controls-heading">
                  <h3>Controls</h3>
                  <span>{item.playground.controls.length}</span>
                </div>
                <div className="control-list">
                  {item.playground.controls.map((control) => (
                    <ControlField
                      control={control}
                      key={control.name}
                      onChange={(value) => updateValue(control.name, value)}
                      value={values[control.name] ?? control.defaultValue}
                    />
                  ))}
                </div>
              </aside></details>}
            </div>
          </>
        ) : (
          <CodePanel
            code={activeCode}
            label={sourceLabel}
            language="tsx"
          />
        )}
      </div>
    </section>
    <section className="component-document-section" id="installation"><h2>Installation</h2><CodePanel code={createInstallationCode(item)} language="bash" label="Install this component" /></section>
    <section className="component-document-section" id="usage"><h2>Usage</h2><CodePanel code={createUsageCode(item, values)} language="tsx" label={item.usage.importName} /></section>
    </>
  );
}

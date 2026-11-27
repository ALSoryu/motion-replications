import React from 'react';
import { Composition } from 'remotion';

import { FramerAiPrompt } from './clips/framer-ai-prompt/FramerAiPrompt';
import { framerAiPromptSchema } from './clips/framer-ai-prompt/schema';
import { framerAiPromptReferencePreset } from './clips/framer-ai-prompt/presets';

import { LineGraph } from './clips/line-graph/LineGraph';
import { lineGraphSchema } from './clips/line-graph/schema';
import { lineGraphReferencePreset } from './clips/line-graph/presets';

import { ScrambleText } from './clips/scramble-text/ScrambleText';
import { scrambleTextSchema } from './clips/scramble-text/schema';
import { scrambleTextReferencePreset } from './clips/scramble-text/presets';

import { TopographyPoster } from './clips/topography-poster/TopographyPoster';
import { topographyPosterSchema } from './clips/topography-poster/schema';
import { topographyPosterReferencePreset } from './clips/topography-poster/presets';

import { AiThinkingMatrix } from './clips/ai-thinking-matrix/AiThinkingMatrix';
import { aiThinkingMatrixSchema } from './clips/ai-thinking-matrix/schema';
import { aiThinkingMatrixReferencePreset } from './clips/ai-thinking-matrix/presets';

import { MagneticFilings } from './clips/magnetic-filings/MagneticFilings';
import { magneticFilingsSchema } from './clips/magnetic-filings/schema';
import { magneticFilingsReferencePreset } from './clips/magnetic-filings/presets';

import { BlueprintPerspective } from './clips/blueprint-perspective/BlueprintPerspective';
import { blueprintPerspectiveSchema } from './clips/blueprint-perspective/schema';
import { blueprintPerspectiveReferencePreset } from './clips/blueprint-perspective/presets';

import { OddLightsCoverflow } from './clips/odd-lights-coverflow/OddLightsCoverflow';
import { oddLightsSchema } from './clips/odd-lights-coverflow/schema';
import { oddLightsReferencePreset } from './clips/odd-lights-coverflow/presets';

import { KreaWindowLogo } from './clips/krea-window-logo/KreaWindowLogo';
import { kreaWindowLogoSchema } from './clips/krea-window-logo/schema';
import { kreaWindowLogoReferencePreset } from './clips/krea-window-logo/presets';

import { AlloMetricCompare } from './clips/allo-metric-compare/AlloMetricCompare';
import { alloMetricCompareSchema } from './clips/allo-metric-compare/schema';
import { alloMetricCompareReferencePreset } from './clips/allo-metric-compare/presets';

import { GalleryHelixEditorial } from './clips/gallery-helix-editorial/GalleryHelixEditorial';
import { galleryHelixSchema } from './clips/gallery-helix-editorial/schema';
import { galleryHelixReferencePreset } from './clips/gallery-helix-editorial/presets';

import { SpecimenPoster } from './clips/specimen-poster/SpecimenPoster';
import { specimenPosterSchema } from './clips/specimen-poster/schema';
import { specimenPosterReferencePreset } from './clips/specimen-poster/presets';

import { GachaCapsule } from './clips/gacha-capsule/GachaCapsule';
import { gachaCapsuleSchema } from './clips/gacha-capsule/schema';
import { gachaCapsuleReferencePreset } from './clips/gacha-capsule/presets';

import { TypewriterKeyboard } from './clips/typewriter-keyboard/TypewriterKeyboard';
import { typewriterKeyboardSchema } from './clips/typewriter-keyboard/schema';
import { typewriterKeyboardReferencePreset } from './clips/typewriter-keyboard/presets';

import { FintechArcDial } from './clips/fintech-arc-dial/FintechArcDial';
import { fintechArcDialSchema } from './clips/fintech-arc-dial/schema';
import { fintechArcDialReferencePreset } from './clips/fintech-arc-dial/presets';

import { SphereGallery3D } from './clips/sphere-gallery-3d/SphereGallery3D';
import { sphereGallerySchema } from './clips/sphere-gallery-3d/schema';
import { sphereGalleryReferencePreset } from './clips/sphere-gallery-3d/presets';

import { LiquidMetalFlower } from './clips/liquid-metal-flower/LiquidMetalFlower';
import { liquidMetalFlowerSchema } from './clips/liquid-metal-flower/schema';
import { liquidMetalFlowerReferencePreset } from './clips/liquid-metal-flower/presets';

import { ParticleOrb3D } from './clips/particle-orb-3d/ParticleOrb3D';
import { particleOrbSchema } from './clips/particle-orb-3d/schema';
import { particleOrbReferencePreset } from './clips/particle-orb-3d/presets';

import { WarpOverlay } from './clips/warp-overlay/WarpOverlay';
import { warpOverlaySchema } from './clips/warp-overlay/schema';
import { warpOverlayReferencePreset } from './clips/warp-overlay/presets';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ===== Typography Top 5 (+ ScrambleText) ===== */}
      <Composition
        id="OddLightsCoverflow"
        component={OddLightsCoverflow}
        durationInFrames={300}
        fps={60}
        width={960}
        height={600}
        schema={oddLightsSchema}
        defaultProps={oddLightsReferencePreset}
      />
      <Composition
        id="KreaWindowLogo"
        component={KreaWindowLogo}
        durationInFrames={210}
        fps={30}
        width={1920}
        height={1080}
        schema={kreaWindowLogoSchema}
        defaultProps={kreaWindowLogoReferencePreset}
      />
      <Composition
        id="AlloMetricCompare"
        component={AlloMetricCompare}
        durationInFrames={300}
        fps={60}
        width={870}
        height={720}
        schema={alloMetricCompareSchema}
        defaultProps={alloMetricCompareReferencePreset}
      />
      <Composition
        id="GalleryHelixEditorial"
        component={GalleryHelixEditorial}
        durationInFrames={186}
        fps={60}
        width={960}
        height={600}
        schema={galleryHelixSchema}
        defaultProps={galleryHelixReferencePreset}
      />
      <Composition
        id="SpecimenPoster"
        component={SpecimenPoster}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1080}
        schema={specimenPosterSchema}
        defaultProps={specimenPosterReferencePreset}
      />
      <Composition
        id="ScrambleText"
        component={ScrambleText}
        durationInFrames={394}
        fps={60}
        width={960}
        height={600}
        schema={scrambleTextSchema}
        defaultProps={scrambleTextReferencePreset}
      />

      {/* ===== Information Top 5 ===== */}
      <Composition
        id="TopographyPoster"
        component={TopographyPoster}
        durationInFrames={395}
        fps={60}
        width={960}
        height={600}
        schema={topographyPosterSchema}
        defaultProps={topographyPosterReferencePreset}
      />
      <Composition
        id="AiThinkingMatrix"
        component={AiThinkingMatrix}
        durationInFrames={488}
        fps={60}
        width={1152}
        height={720}
        schema={aiThinkingMatrixSchema}
        defaultProps={aiThinkingMatrixReferencePreset}
      />
      <Composition
        id="MagneticFilings"
        component={MagneticFilings}
        durationInFrames={261}
        fps={60}
        width={960}
        height={600}
        schema={magneticFilingsSchema}
        defaultProps={magneticFilingsReferencePreset}
      />
      <Composition
        id="BlueprintPerspective"
        component={BlueprintPerspective}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        schema={blueprintPerspectiveSchema}
        defaultProps={blueprintPerspectiveReferencePreset}
      />
      <Composition
        id="LineGraph"
        component={LineGraph}
        durationInFrames={146}
        fps={60}
        width={960}
        height={600}
        schema={lineGraphSchema}
        defaultProps={lineGraphReferencePreset}
      />

      {/* ===== Interface Top 5 ===== */}
      <Composition
        id="GachaCapsule"
        component={GachaCapsule}
        durationInFrames={435}
        fps={60}
        width={1080}
        height={1080}
        schema={gachaCapsuleSchema}
        defaultProps={gachaCapsuleReferencePreset}
      />
      <Composition
        id="FramerAiPrompt"
        component={FramerAiPrompt}
        durationInFrames={96}
        fps={30}
        width={1920}
        height={1076}
        schema={framerAiPromptSchema}
        defaultProps={framerAiPromptReferencePreset}
      />
      <Composition
        id="TypewriterKeyboard"
        component={TypewriterKeyboard}
        durationInFrames={300}
        fps={60}
        width={1080}
        height={1080}
        schema={typewriterKeyboardSchema}
        defaultProps={typewriterKeyboardReferencePreset}
      />
      <Composition
        id="FintechArcDial"
        component={FintechArcDial}
        durationInFrames={360}
        fps={60}
        width={1080}
        height={1080}
        schema={fintechArcDialSchema}
        defaultProps={fintechArcDialReferencePreset}
      />
      <Composition
        id="SphereGallery3D"
        component={SphereGallery3D}
        durationInFrames={397}
        fps={60}
        width={960}
        height={600}
        schema={sphereGallerySchema}
        defaultProps={sphereGalleryReferencePreset}
      />

      {/* ===== Effects Top 3 ===== */}
      <Composition
        id="LiquidMetalFlower"
        component={LiquidMetalFlower}
        durationInFrames={193}
        fps={24}
        width={1024}
        height={576}
        schema={liquidMetalFlowerSchema}
        defaultProps={liquidMetalFlowerReferencePreset}
      />
      <Composition
        id="ParticleOrb3D"
        component={ParticleOrb3D}
        durationInFrames={396}
        fps={60}
        width={960}
        height={600}
        schema={particleOrbSchema}
        defaultProps={particleOrbReferencePreset}
      />
      <Composition
        id="WarpOverlay"
        component={WarpOverlay}
        durationInFrames={359}
        fps={60}
        width={960}
        height={600}
        schema={warpOverlaySchema}
        defaultProps={warpOverlayReferencePreset}
      />
    </>
  );
};

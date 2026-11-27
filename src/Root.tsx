import React from 'react';
import { Composition } from 'remotion';
import { FramerAiPrompt } from './clips/framer-ai-prompt/FramerAiPrompt';
import { framerAiPromptSchema } from './clips/framer-ai-prompt/schema';
import { LineGraph } from './clips/line-graph/LineGraph';
import { lineGraphSchema } from './clips/line-graph/schema';
import { ScrambleText } from './clips/scramble-text/ScrambleText';
import { scrambleTextSchema } from './clips/scramble-text/schema';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FramerAiPrompt"
        component={FramerAiPrompt}
        durationInFrames={96}
        fps={30}
        width={1920}
        height={1076}
        schema={framerAiPromptSchema}
        defaultProps={{
          headerTitle: 'New Chat',
          placeholder: 'Ask Framer...',
          promptText:
            'Create a sleek black homepage for an AI well-being research lab called Bloom.',
          modelName: 'Opus 4.8',
          accentColor: '#3b82f6',
          highlightColor: '#e0f2fe',
          backgroundColor: '#010208',
        }}
      />

      <Composition
        id="LineGraph"
        component={LineGraph}
        durationInFrames={146}
        fps={60}
        width={960}
        height={600}
        schema={lineGraphSchema}
        defaultProps={{
          backgroundColor: '#0a100e',
          cardColor: '#0f1614',
          lineColor: '#7cdac0',
          negativeColor: '#e05297',
          positiveColor: '#7cdac0',
          points: [
            { x: 74, y: 214, delta: -42 },
            { x: 170, y: 264, delta: -73 },
            { x: 272, y: 198, delta: -30 },
            { x: 368, y: 216, delta: -18 },
            { x: 472, y: 162, delta: 72 },
            { x: 572, y: 98, delta: 88 },
          ],
        }}
      />

      <Composition
        id="ScrambleText"
        component={ScrambleText}
        durationInFrames={394}
        fps={60}
        width={960}
        height={600}
        schema={scrambleTextSchema}
        defaultProps={{
          text: 'Stagger',
          backgroundColor: '#0b100e',
          textColor: '#f2f4f3',
          glyphColor: '#e4ebe7',
          fontSize: 52,
          glyphSet: '■□◇░▒▓█†‡※@#$%&!()[]{}~.-`',
          waves: 3,
        }}
      />
    </>
  );
};

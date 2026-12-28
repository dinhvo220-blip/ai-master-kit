import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Mini, TOTAL_F} from './Mini';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Mini', component: Mini as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: false}}),
  React.createElement(Composition, {id: 'MiniSafe', component: Mini as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: true}}));
registerRoot(Root);

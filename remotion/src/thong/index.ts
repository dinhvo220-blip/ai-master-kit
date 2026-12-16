import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Th, TOTAL_F} from './Th';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Th', component: Th as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: false}}),
  React.createElement(Composition, {id: 'ThSafe', component: Th as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: true}}));
registerRoot(Root);

import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Bs, TOTAL_F} from './Bs';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Bs', component: Bs as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: false}}),
  React.createElement(Composition, {id: 'BsSafe', component: Bs as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: true}}));
registerRoot(Root);

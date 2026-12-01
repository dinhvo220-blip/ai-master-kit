import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Rb, TOTAL_F} from './Rb';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Rb', component: Rb as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: false}}),
  React.createElement(Composition, {id: 'RbSafe', component: Rb as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: true}}));
registerRoot(Root);

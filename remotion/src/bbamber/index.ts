import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Amber, TOTAL_F} from './Amber';
const Root: React.FC = () => React.createElement(React.Fragment, null,
  React.createElement(Composition, {id: 'Amber', component: Amber as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: false}}),
  React.createElement(Composition, {id: 'AmberSafe', component: Amber as any, durationInFrames: TOTAL_F, fps: 30, width: 1080, height: 1920, defaultProps: {safe: true}}));
registerRoot(Root);

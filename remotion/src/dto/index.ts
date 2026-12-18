import React from 'react';
import {registerRoot, Composition} from 'remotion';
import {Dto} from './Dto';
import data from './data.json';
const Root: React.FC = () => React.createElement(Composition as any, {id: 'Dto3Chai', component: Dto, durationInFrames: (data as any).frames, fps: 30, width: 1080, height: 1920, defaultProps: {d: data}});
registerRoot(Root);

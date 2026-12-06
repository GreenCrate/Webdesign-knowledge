// Site config for the knowledge-wiki engine (github:GreenCrate/knowledge). See its README, "Using the engine".
import components from './scripts/components.mjs';

export default {
  labels: ['component', 'components'],
  defaultType: 'component',
  defaultIcon: 'box',
  typeIcons: { component: 'box', pattern: 'panels', palette: 'palette', theme: 'theme', utility: 'code', guide: 'book', document: 'file' },
  plugins: [components],
};

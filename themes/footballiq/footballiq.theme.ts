// The footballiq theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in footballiq.settings.json and the generated footballiq.settings.ts;
// change them with `astryx experimental theme editor set footballiq ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {footballiqSettings} from './footballiq.settings';

export const footballiqTheme = defineTheme({
  extends: footballiqSettings,
  name: 'footballiq',
});

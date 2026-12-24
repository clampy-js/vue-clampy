import VueClampy from './directive';
import { setDefaults } from './directive';

const install = function(Vue, options) {
  if (options) setDefaults(options);
  Vue.directive('clampy', VueClampy);
  Vue.prototype.$clampy = VueClampy.clampy;
};

VueClampy.install = install;
VueClampy.setDefaults = setDefaults;
VueClampy.clampy = VueClampy.clampy.clamp;

if (typeof window !== 'undefined' && window.Vue) {
  window.VueClampy = VueClampy;
  window.VueClampy.setDefaults = setDefaults;
  window.Vue.use(install);
}
export default VueClampy;

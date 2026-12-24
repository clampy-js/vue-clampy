import Vue from 'vue';
import { mount } from '@vue/test-utils';
import clampy from '../src/index.js';

Vue.config.productionTip = false;
Vue.config.devtools = false;
Vue.use(clampy);

let nativeGetComputedStyle;

describe('v-clampy', () => {
  beforeEach(() => {
    clampy.setDefaults({
      clamp: 'auto',
      truncationChar: '…',
      splitOnChars: ['.', '-', '–', '—', ' '],
      useNativeClamp: false
    });

    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get() {
        return 20;
      }
    });
    Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
      configurable: true,
      get() {
        return this.textContent.length > 18 ? 100 : 20;
      }
    });

    nativeGetComputedStyle = window.getComputedStyle.bind(window);
    window.getComputedStyle = (element) => {
      const computed = nativeGetComputedStyle(element);
      return {
        getPropertyValue(property) {
          if (property === 'line-height') return '20px';
          if (property === 'font-size') return '16px';
          return computed.getPropertyValue(property);
        }
      };
    };
  });

  afterEach(() => {
    window.getComputedStyle = nativeGetComputedStyle;
  });

  it('clamps mounted content and preserves the directive/plugin API', () => {
    const wrapper = mount({
      template: '<p style="line-height: 20px" v-clampy="1">one two three four five six seven</p>'
    });

    expect(wrapper.text()).toMatch(/…$/);
    expect(wrapper.text()).not.toBe('one two three four five six seven');
    expect(wrapper.element.__VueClampy.clampValue).toBe(1);
    expect(typeof clampy.install).toBe('function');
    expect(typeof Vue.prototype.$clampy).toBe('function');

    wrapper.destroy();
    expect(wrapper.element.__VueClampy).toBeUndefined();
  });

  it('reports truncation only for opted-in bindings', () => {
    const values = [];
    const wrapper = mount({
      template: '<div><p v-clampy="binary">one two three four five six seven</p><p v-clampy="report">short</p><p v-clampy="silent">one two three four five six seven</p></div>',
      data() {
        const onDidClamp = (value) => values.push(value);
        return {
          binary: { clamp: 1, search: 'binary', reportDidClamp: true, onDidClamp },
          report: { clamp: 1, reportDidClamp: true, onDidClamp },
          silent: { clamp: 1, onDidClamp }
        };
      }
    });

    try {
      expect(values).toEqual([true, false]);
      expect(wrapper.findAll('p').at(0).text()).toMatch(/…$/);
      expect(wrapper.findAll('p').at(1).text()).toBe('short');
    } finally {
      wrapper.destroy();
    }
  });
});

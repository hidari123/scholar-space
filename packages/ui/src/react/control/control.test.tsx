import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithI18n } from '../../test-utils';
import { DropdownMenu, MenuBar, Rate, SwatchPicker } from './extra';
import {
  Button,
  ButtonGroup,
  Checkbox,
  ControlGroup,
  Input,
  NumberInput,
  Radio,
  SearchInput,
  SegmentedControl,
  Select,
  Tabs,
  Textarea,
} from './index';

describe('L2 控件组件', () => {
  describe('Button', () => {
    it('primary 变体渲染成主色按钮', () => {
      renderWithI18n(<Button variant="primary">主要操作</Button>);
      expect(screen.getByRole('button', { name: '主要操作' })).toBeTruthy();
    });

    it(' AntD 兼容 —— type="primary" 也认', () => {
      renderWithI18n(<Button type="primary">兼容写法</Button>);
      const button = screen.getByRole('button', { name: '兼容写法' });
      expect(button.className).toContain('ant-btn-primary');
    });

    it(' variant 优先于 type', () => {
      renderWithI18n(
        <Button variant="text" type="primary">
          优先
        </Button>,
      );
      const button = screen.getByRole('button', { name: '优先' });
      expect(button.className).toContain('ant-btn-text');
      expect(button.className).not.toContain('ant-btn-primary');
    });

    it('loading 时禁用', () => {
      renderWithI18n(<Button loading>加载中</Button>);
      const button = screen.getByRole('button');
      expect(button.hasAttribute('disabled')).toBe(true);
    });

    it('danger 变体', () => {
      renderWithI18n(<Button danger>删除</Button>);
      // **AntD 会在两个汉字之间插空格**（自动加的两端间距），
      //    所以用正则匹配而不是精确字符串。
      expect(screen.getByRole('button', { name: /删\s*除/ }).className).toContain(
        'ant-btn-dangerous',
      );
    });
  });

  describe('ButtonGroup', () => {
    it('渲染所有子按钮', () => {
      renderWithI18n(
        <ButtonGroup>
          <Button>一</Button>
          <Button>二</Button>
        </ButtonGroup>,
      );
      expect(screen.getByRole('button', { name: '一' })).toBeTruthy();
      expect(screen.getByRole('button', { name: '二' })).toBeTruthy();
    });
  });

  describe('Input', () => {
    it('有 label 时可被辅助技术识别', () => {
      renderWithI18n(<Input label="用户名" />);
      expect(screen.getByRole('textbox', { name: '用户名' })).toBeTruthy();
    });

    it(' 密码输入带显示/隐藏切换', () => {
      renderWithI18n(<Input password label="密码" />);
      const toggle = screen.getByRole('button', { name: '显示密码' });
      expect(toggle).toBeTruthy();
    });

    it('onChange 传出字符串', () => {
      const onChange = vi.fn();
      renderWithI18n(<Input onChange={onChange} label="测试" />);
      const input = screen.getByRole('textbox');
      // **用 fireEvent.change**——
      //    AntD 的 Input 监听的是 React 的 onChange（合成 change 事件），
      //    手动 dispatch 原生 Event 不会触发。
      fireEvent.change(input, { target: { value: 'hello' } });
      expect(onChange).toHaveBeenCalledWith('hello');
    });
  });

  describe('Textarea', () => {
    it('渲染多行输入', () => {
      renderWithI18n(<Textarea label="正文" />);
      expect(screen.getByRole('textbox', { name: '正文' })).toBeTruthy();
    });
  });

  describe('NumberInput', () => {
    it('渲染数字输入', () => {
      renderWithI18n(<NumberInput label="数量" />);
      expect(screen.getByRole('spinbutton', { name: '数量' })).toBeTruthy();
    });
  });

  describe('Select', () => {
    it('渲染选择器', () => {
      renderWithI18n(<Select label="语言" options={[{ value: 'zh', label: '中文' }]} value="zh" />);
      expect(screen.getByRole('combobox', { name: '语言' })).toBeTruthy();
    });
  });

  describe('Checkbox / Radio', () => {
    it('Checkbox 正确暴露选中态', () => {
      renderWithI18n(<Checkbox checked onChange={() => {}} label="同意" />);
      // **AntD 的 Checkbox 用原生 input 的 `checked` 属性**，
      //    不是 `aria-checked`—— 原生控件本身就带选中语义。
      const checkbox = screen.getByRole('checkbox', { name: '同意' }) as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
    });

    it('Input 的 error 状态会传给 AntD', () => {
      // ** 「填错了」必须有视觉反馈 **。
      renderWithI18n(<Input status="error" label="邮箱" />);
      const input = screen.getByLabelText('邮箱');
      // ** AntD 的 error 状态会给容器加 `ant-input-status-error` **。
      expect(input.closest('.ant-input-status-error')).toBeTruthy();
    });

    it('Select 的 error 状态会传给 AntD', () => {
      renderWithI18n(<Select label="状态" status="error" options={[{ value: 'a', label: 'A' }]} />);
      expect(screen.getByLabelText('状态').closest('.ant-select-status-error')).toBeTruthy();
    });

    it('Checkbox 不受控时能自己勾选', () => {
      // ** 不传 `checked` 就是不受控 **——
      // ** 组件自己管状态 **，
      // ** 否则「不传 checked」的用法会变成「永远选不中」**。
      renderWithI18n(<Checkbox defaultChecked label="同意" />);
      const checkbox = screen.getByRole('checkbox', { name: '同意' }) as HTMLInputElement;
      expect(checkbox.checked).toBe(true);

      checkbox.click();
      expect(checkbox.checked).toBe(false);
    });

    it('Checkbox 不受控时也会回调 onChange', () => {
      const onChange = vi.fn();
      renderWithI18n(<Checkbox label="同意" onChange={onChange} />);
      const checkbox = screen.getByRole('checkbox', { name: '同意' }) as HTMLInputElement;
      expect(checkbox.checked).toBe(false);

      checkbox.click();
      expect(onChange).toHaveBeenCalledWith(true);
      expect(checkbox.checked).toBe(true);
    });

    it('Checkbox 受控时以外部值为准', () => {
      // ** 受控时组件不能自己改 **——
      // ** 不然就成了「半受控」**，** 状态会两边跑 **。
      const onChange = vi.fn();
      renderWithI18n(<Checkbox checked={false} label="同意" onChange={onChange} />);
      const checkbox = screen.getByRole('checkbox', { name: '同意' }) as HTMLInputElement;

      checkbox.click();
      expect(onChange).toHaveBeenCalledWith(true);
      // ** 父组件没改 value **，** 视觉上就不该变 **。
      expect(checkbox.checked).toBe(false);
    });

    it('Radio 不受控时能自己选中', () => {
      renderWithI18n(
        <Radio
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
        />,
      );
      const radio = screen.getByRole('radio', { name: 'B' }) as HTMLInputElement;
      expect(radio.checked).toBe(false);

      radio.click();
      expect(radio.checked).toBe(true);
    });

    it('Radio 组渲染所有选项', () => {
      renderWithI18n(
        <Radio
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
          value="a"
          onChange={() => {}}
        />,
      );
      expect(screen.getByRole('radio', { name: 'A' })).toBeTruthy();
      expect(screen.getByRole('radio', { name: 'B' })).toBeTruthy();
    });
  });

  describe('SegmentedControl', () => {
    it('渲染分段控件', () => {
      renderWithI18n(
        <SegmentedControl
          label="模式"
          options={[{ value: 'a', label: 'A' }]}
          value="a"
          onChange={() => {}}
        />,
      );
      expect(screen.getByLabelText('模式')).toBeTruthy();
    });

    it('不受控时能自己切换', () => {
      // ** 不传 `value` 就是不受控 **。
      renderWithI18n(
        <SegmentedControl
          label="模式"
          options={[
            { value: 'a', label: 'A' },
            { value: 'b', label: 'B' },
          ]}
        />,
      );
      // ** AntD 的 Segmented 用父节点的 `class` 表达选中 **。
      const optionB = screen.getByText('B');
      const itemB = optionB.closest('.ant-segmented-item');
      expect(itemB?.className).not.toContain('ant-segmented-item-selected');

      optionB.click();
      expect(itemB?.className).toContain('ant-segmented-item-selected');
    });
  });

  describe('SearchInput', () => {
    it('有快捷键提示', () => {
      renderWithI18n(<SearchInput shortcut="⌘K" placeholder="搜索" />);
      expect(screen.getByText('⌘K')).toBeTruthy();
    });
  });

  describe('Tabs', () => {
    it('渲染所有标签', () => {
      renderWithI18n(
        <Tabs
          items={[
            { key: 'a', label: '全部' },
            { key: 'b', label: '我的' },
          ]}
          activeKey="a"
          onChange={() => {}}
        />,
      );
      expect(screen.getByRole('tab', { name: '全部' }).getAttribute('aria-selected')).toBe('true');
      expect(screen.getByRole('tab', { name: '我的' })).toBeTruthy();
    });

    it('点击切换', () => {
      const onChange = vi.fn();
      renderWithI18n(
        <Tabs
          items={[
            { key: 'a', label: '全部' },
            { key: 'b', label: '我的' },
          ]}
          activeKey="a"
          onChange={onChange}
        />,
      );
      screen.getByRole('tab', { name: '我的' }).click();
      expect(onChange).toHaveBeenCalledWith('b');
    });
  });

  describe('ControlGroup', () => {
    it('有错误时显示错误而非提示', () => {
      renderWithI18n(
        <ControlGroup label="邮箱" error="格式不对" hint="我们不会泄露">
          <input aria-label="邮箱" />
        </ControlGroup>,
      );
      expect(screen.getByRole('alert')).toBeTruthy();
      expect(screen.queryByText('我们不会泄露')).toBeNull();
    });

    it('必填标记', () => {
      const { container } = renderWithI18n(
        <ControlGroup label="邮箱" required>
          <input aria-label="邮箱" />
        </ControlGroup>,
      );
      expect(container.textContent).toContain('*');
    });
  });

  describe('DropdownMenu / MenuBar', () => {
    it('渲染下拉触发器', () => {
      renderWithI18n(
        <DropdownMenu items={[{ key: 'a', label: '操作' }]}>
          <button type="button">触发</button>
        </DropdownMenu>,
      );
      expect(screen.getByRole('button', { name: '触发' })).toBeTruthy();
    });

    it('渲染菜单栏', () => {
      renderWithI18n(<MenuBar items={[{ key: 'a', label: '文件' }]} onSelect={() => {}} />);
      expect(screen.getByText('文件')).toBeTruthy();
    });
  });

  describe('SwatchPicker', () => {
    it('渲染色板并标记选中项', () => {
      renderWithI18n(
        <SwatchPicker value="#ff0000" presets={['#ff0000', '#00ff00']} onChange={() => {}} />,
      );
      const selected = screen.getByRole('button', { name: '#ff0000' });
      expect(selected.getAttribute('aria-pressed')).toBe('true');
    });
  });

  describe('Rate', () => {
    it('渲染 5 颗星', () => {
      renderWithI18n(<Rate value={3} onChange={() => {}} />);
      // ** 改用 AntD 的 `Rate` 之后 **，
      // ** 星星是 `<li role="radio">` **，** 不是 `<button>` **。
      expect(screen.getAllByRole('radio')).toHaveLength(5);
    });

    it(' 再次点击当前分 = 清空', () => {
      const onChange = vi.fn();
      renderWithI18n(<Rate value={3} onChange={onChange} />);
      // ** AntD 的 `Rate` 用 `allowClear` **，
      // ** 再次点击当前分会给 `onChange(0)` **。
      const third = screen.getAllByRole('radio')[2];
      third?.click();
      expect(onChange).toHaveBeenCalledWith(0);
    });
  });

  describe('SwatchPicker（我们封装的色板）', () => {
    it(' 选中项用 aria-pressed 表达（不是 role=radio）', () => {
      renderWithI18n(
        <SwatchPicker value="#ff0000" presets={['#ff0000', '#00ff00']} onChange={() => {}} />,
      );
      const selected = screen.getByRole('button', { name: '#ff0000' });
      expect(selected.getAttribute('aria-pressed')).toBe('true');
      expect(screen.getByRole('button', { name: '#00ff00' }).getAttribute('aria-pressed')).toBe(
        'false',
      );
    });

    it(' 是 fieldset（语义正确的一组按钮）', () => {
      const { container } = renderWithI18n(
        <SwatchPicker value="#ff0000" presets={['#ff0000']} onChange={() => {}} />,
      );
      expect(container.querySelector('fieldset')).toBeTruthy();
    });
  });
});

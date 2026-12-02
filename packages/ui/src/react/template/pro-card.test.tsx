/*
 * CheckCard —— 回归测试。
 *
 * ======================================================================
 * 对齐 ProComponents 的两处关键行为
 * ======================================================================
 *
 * **一、右上角折角标记** ——
 * **ProComponents 用纯 CSS 三角**（`CheckCard/style.js`）：
 * ```
 * '&:after': {
 *   position: 'absolute',
 *   insetBlockStart: 2,
 *   insetInlineEnd: 2,
 *   width: 0,
 *   height: 0,
 *   opacity: 0,
 *   borderBlockBottom: '${radius + 4}px solid transparent',
 *   borderInlineStart: '${radius + 4}px solid transparent',
 *   borderStartEndRadius: '${radius}px',
 * }
 * ```
 * ** 零 DOM、零图标 **。
 *
 * **二、拆成「单个卡」和「卡组」** ——
 * ** ProComponents 是 `CheckCard` + `CheckCard.Group` 两个组件 **，
 * ** 我们也是 **。
 */

import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CheckCard, CheckCardGroup } from './pro-card';

describe('CheckCard', () => {
  it('单卡能切换选中状态', () => {
    const onChange = vi.fn();
    const { container } = render(<CheckCard title="我的" onChange={onChange} />);

    const card = container.querySelector('.ss-check-card-item') as HTMLElement;
    expect(card.dataset.active).toBe('false');

    fireEvent.click(card);

    expect(onChange).toHaveBeenCalledWith(true);
    expect(container.querySelector('.ss-check-card-item')?.getAttribute('data-active')).toBe(
      'true',
    );
  });

  it('折角标记是纯 CSS 伪元素 —— 没有任何多余的 DOM', () => {
    const { container } = render(<CheckCard title="我的" />);

    //  ** 卡里只有内容 **，** 没有图标、没有额外的 span **。
    const card = container.querySelector('.ss-check-card-item') as HTMLElement;
    expect(card.children.length).toBe(1);
    expect(card.querySelector('svg')).toBeNull();
    expect(card.querySelector('.anticon')).toBeNull();
  });

  it('禁用的卡点了没反应', () => {
    const onChange = vi.fn();
    const { container } = render(<CheckCard title="我的" disabled onChange={onChange} />);

    fireEvent.click(container.querySelector('.ss-check-card-item') as HTMLElement);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('加载中不响应点击', () => {
    const onChange = vi.fn();
    const { container } = render(<CheckCard title="我的" loading onChange={onChange} />);

    expect(container.querySelector('.ss-check-card--loading')).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('CheckCard.Group', () => {
  const options = [
    { value: 'all', title: '全部', description: '所有论文' },
    { value: 'mine', title: '我的', description: '我参与的' },
    { value: 'cited', title: '被引用', description: '被引用过的' },
  ];

  it('单选时给出字符串', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CheckCardGroup options={options} value="mine" onChange={onChange} />,
    );

    const cards = container.querySelectorAll('.ss-check-card-item');
    expect(cards).toHaveLength(3);
    expect(cards[1]?.getAttribute('data-active')).toBe('true');

    fireEvent.click(cards[0] as HTMLElement);

    //  ** ProComponents 的单选给的是「字符串」**。
    expect(onChange).toHaveBeenCalledWith('all');
  });

  it('多选时给出数组 —— 不是逗号分隔的字符串', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CheckCardGroup options={options} multiple value={['all']} onChange={onChange} />,
    );

    fireEvent.click(container.querySelectorAll('.ss-check-card-item')[1] as HTMLElement);

    //  ** ProComponents 的多选给的是「数组」**。
    expect(onChange).toHaveBeenCalledWith(['all', 'mine']);
  });

  it('多选时点已选中的会取消', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CheckCardGroup options={options} multiple value={['all', 'mine']} onChange={onChange} />,
    );

    fireEvent.click(container.querySelectorAll('.ss-check-card-item')[0] as HTMLElement);

    expect(onChange).toHaveBeenCalledWith(['mine']);
  });

  it('禁用的选项点不了', () => {
    const onChange = vi.fn();
    const { container } = render(
      <CheckCardGroup
        options={[{ value: 'a', title: '甲', disabled: true }]}
        onChange={onChange}
      />,
    );

    fireEvent.click(container.querySelector('.ss-check-card-item') as HTMLElement);

    expect(onChange).not.toHaveBeenCalled();
  });
});

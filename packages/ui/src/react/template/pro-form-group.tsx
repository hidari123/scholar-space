/*
 * ProFormGroup —— 表单分组。
 *
 * ======================================================================
 * 为什么分组
 * ======================================================================
 *
 * **表单超过 10 个字段就很难读了**——
 * **用户不知道哪些是必填、哪些是高级选项**。
 *
 * **分组把字段切成块**，
 * **每块可以有自己的标题、说明、折叠**。
 */

'use client';

import { Collapse } from '../../antd';
import type { ProFormGroupProps } from './pro-form';

/**
 * ProFormGroup —— 表单分组。
 *
 * @param props 组件属性
 * @returns 渲染结果
 */
export function ProFormGroup({
  title,
  description,
  collapsible = false,
  collapseIcon,
  children,
}: ProFormGroupProps) {
  //  ** 有标题才分组 ** ——  ** 没标题的话就是普通容器 **。
  if (title === undefined) {
    return <div className="ss-pro-form-group">{children}</div>;
  }

  const items = [
    {
      key: 'group',
      label: (
        <div className="ss-pro-form-group-head">
          <span className="ss-pro-form-group-title">{title}</span>
          {description ? <span className="ss-pro-form-group-desc">{description}</span> : null}
        </div>
      ),
      children: <div className="ss-pro-form-group-body">{children}</div>,
    },
  ];

  if (!collapsible) {
    //  ** 不可折叠 ** ——  ** 直接展开 **。
    return (
      <div className="ss-pro-form-group ss-pro-form-group--plain">
        <div className="ss-pro-form-group-head">
          <span className="ss-pro-form-group-title">{title}</span>
          {description ? <span className="ss-pro-form-group-desc">{description}</span> : null}
        </div>
        <div className="ss-pro-form-group-body">{children}</div>
      </div>
    );
  }

  return (
    <Collapse
      className="ss-pro-form-group-collapse"
      ghost
      defaultActiveKey={['group']}
      items={items}
      expandIcon={({ isActive }) =>
        collapseIcon ?? (
          <span
            aria-hidden
            style={{
              display: 'inline-block',
              transform: isActive ? 'rotate(180deg)' : 'none',
              transition: 'transform 200ms var(--ease-swift)',
              fontSize: 11,
            }}
          >
            ▾
          </span>
        )
      }
    />
  );
}

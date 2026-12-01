'use client';

/**
 **顶栏搜索**——**「点击展开」**。
 *
 **为什么是「点击展开」而不是「常驻输入框」**——
 **用户明确选了「点击展开」**。
 **实测理由**：
 **① 顶栏空间宝贵**——**常驻一个 240px 的输入框会挤掉导航**；
 **②「搜索」对多数页面是低频操作**——**常驻就是浪费**；
 **③ 折叠态下更友好**——**只占 36px**。
 *
 **交互细节**——
 **① 点击图标 → 展开输入框并自动聚焦**；
 **② 输入内容后点外面 / 按 Esc → 收起**（**但保留内容**）；
 **③ 展开时用「Cmd/Ctrl + K」也能唤起**（**专业工具的惯例**）。
 */

import * as React from 'react';
import { IconClose, IconSearch } from '../atomic/icons';

export interface SiteSearchProps {
  /** 搜索框的占位文案。*/
  placeholder?: string | undefined;
  /** 输入时的回调。*/
  onSearch?: ((value: string) => void) | undefined;
  /** 回车时的回调。*/
  onSubmit?: ((value: string) => void) | undefined;
  /** 自定义渲染（**给了就用它，忽略内置输入框**）。*/
  children?: React.ReactNode;
  className?: string | undefined;
}

/* *
 * **顶栏搜索（点击展开）**。
 *
 * @param props 组件属性
 * @returns 搜索标记
 */
export function SiteSearch({
  placeholder = '搜索…',
  onSearch,
  onSubmit,
  children,
  className,
}: SiteSearchProps) {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState('');
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  // **展开后自动聚焦**
  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // **⌘/Ctrl + K 唤起**
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleChange = (next: string): void => {
    setValue(next);
    onSearch?.(next);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (event.key === 'Enter') {
      onSubmit?.(value);
    }
  };

  return (
    <div
      {...(className ? { className } : {})}
      className="ss-site-search"
      data-open={open ? 'true' : 'false'}
    >
      <button
        type="button"
        className="ss-site-search-trigger"
        aria-label={open ? '关闭搜索' : '打开搜索'}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <IconClose size={16} /> : <IconSearch size={16} />}
      </button>

      {open
        ? (children ?? (
            <input
              ref={inputRef}
              type="search"
              className="ss-site-search-input"
              placeholder={placeholder}
              value={value}
              onChange={(event) => handleChange(event.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                // **空的时候自动收起**——**有内容就留着，方便接着改**
                if (!value) setOpen(false);
              }}
            />
          ))
        : null}
    </div>
  );
}

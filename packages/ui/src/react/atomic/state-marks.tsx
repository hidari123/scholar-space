/* biome-ignore-all lint/a11y/noSvgWithoutTitle: 状态标记的无障碍标签走 svg 上的 title，有 label 时才渲染 */

'use client';

/**
 * ② 状态标记 —— 成功 / 失败。
 *
 * 为什么不用 AntD 的 Result 图标
 *   AntD 的 status="error" 是一个大红色的叉，
 *   直径 72px，颜色是纯红 —— 在页面上非常刺眼，
 *   而且和我们的插画风格（手绘、柔和）完全不搭。
 *
 * 现在的设计
 *   一个柔和的圆底 + 手绘感的对勾/叉。
 *   颜色用马卡龙色系（success / error），
 *   大小可调，默认 56px。
 */
export interface StateMarkProps {
  /** 状态。 */
  status: 'success' | 'error';
  /** 尺寸（px）—— 圆的直径。 */
  size?: number | undefined;
  /** 无障碍标签 —— 不给就是纯装饰。 */
  label?: string | undefined;
  className?: string | undefined;
}

/**
 * 状态标记。
 *
 * @param props the component props
 * @returns the mark markup
 */
export function StateMark({ status, size = 56, label, className }: StateMarkProps) {
  const isSuccess = status === 'success';

  return (
    <span
      className={['ss-state-mark', `ss-state-mark-${status}`, className ?? '']
        .filter(Boolean)
        .join(' ')}
      style={{ width: size, height: size }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      >
        {/* 无障碍标题 —— 有 label 时才渲染 */}
        {label ? <title>{label}</title> : null}

        {/* 柔和的圆底 */}
        <circle cx="28" cy="28" r="26" fill="currentColor" opacity="0.14" />
        <circle cx="28" cy="28" r="26" stroke="currentColor" strokeWidth="1.6" opacity="0.28" />

        {/* 勾 / 叉 */}
        {isSuccess ? (
          <path
            d="M17 29 L24 36 L39 21"
            stroke="currentColor"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <>
            <path d="M20 20 L36 36" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M36 20 L20 36" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          </>
        )}
      </svg>
    </span>
  );
}

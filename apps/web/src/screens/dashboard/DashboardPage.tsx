'use client';

/* *
 * 工作台页—— 主仓（集成壳）的首页。
 *
 * **这里不放业务数据**——
 *    论文库 / 演示文稿 / 编排 / 社区都在各自的独立站里。
 *    工作台只做两件事：
 *      ① 展示各独立站是否在线
 *      ② 提供跳转入口
 *
 * **不聚合业务数据**——
 *    要聚合就得主仓装 5 个 Python 服务，
 *    那就破坏了「独立部署」的意义。
 *    各站自己有自己的首页。
 */

import {
  AsyncBoundary,
  Badge,
  Button,
  Col,
  EmptyState,
  EntityCard,
  Flex,
  PageFrame,
  Row,
  Space,
  StatTile,
  useTranslate,
} from '@scholarspace/ui';
import { SITES, useSiteStatus } from '../../data/queries';

/* *
 * 工作台页。
 */
export function DashboardPage() {
  const t = useTranslate();

  const status = useSiteStatus();

  const online = status.data?.filter((site) => site.available).length ?? 0;

  return (
    <PageFrame
      title={t('app.page.dashboard.title')}
      description={t('app.page.dashboard.description')}
      actions={
        <Space>
          <Button type="primary">{t('app.dashboard.action.newProject')}</Button>
          <Button>{t('app.dashboard.action.newFlow')}</Button>
        </Space>
      }
    >
      <Flex vertical gap="large" style={{ width: '100%' }}>
        {/* 统计 */}
        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <StatTile
              label={t('app.dashboard.stat.online')}
              value={online}
              suffix={`/ ${SITES.length}`}
            />
          </Col>
          <Col xs={24} md={8}>
            <StatTile label={t('app.dashboard.stat.sites')} value={SITES.length} />
          </Col>
          <Col xs={24} md={8}>
            <StatTile label={t('app.dashboard.stat.tests')} value={1250} />
          </Col>
        </Row>

        {/* 各站状态 */}
        <AsyncBoundary
          loading={status.isPending}
          error={status.error}
          empty={false}
          onRetry={() => void status.refetch()}
          rows={3}
        >
          <Row gutter={[16, 16]}>
            {SITES.map((site) => {
              const live = status.data?.find((item) => item.id === site.id);
              const available = live?.available ?? false;

              return (
                <Col xs={24} md={12} lg={8} key={site.id}>
                  {/**用组件，不在页面里写样式**——
                   **用户要求：「演示页面只是展示出来，不要在演示页面上加任何多余样式」**。
                   **之前这里是一堆 inline style，边框颜色还写死了 `#f0f0f0`**。*/}
                  <EntityCard
                    title={t(site.labelKey)}
                    summary={t('app.dashboard.site.description', { label: t(site.labelKey) })}
                    badge={
                      <Badge
                        status={available ? 'success' : 'default'}
                        text={
                          available
                            ? t('app.dashboard.site.online')
                            : t('app.dashboard.site.offline')
                        }
                      />
                    }
                    actions={
                      <Button
                        type="primary"
                        disabled={!available}
                        onClick={() => {
                          if (live?.url) window.open(live.url, '_blank', 'noopener');
                        }}
                      >
                        {t('app.dashboard.site.open')}
                      </Button>
                    }
                  />
                </Col>
              );
            })}
          </Row>
        </AsyncBoundary>

        {/* 空态提示—— 没有站上线时 */}
        {status.data && online === 0 ? (
          <EmptyState
            // **接插画**—— 按当前配色自动加载对应的 webp
            illustration="no-projects"
            title={t('app.dashboard.site.noneOnline')}
            description={t('app.dashboard.site.noneOnlineHint')}
          />
        ) : null}
      </Flex>
    </PageFrame>
  );
}

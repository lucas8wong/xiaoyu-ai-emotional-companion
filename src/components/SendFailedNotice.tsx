/**
 * 「这一轮 AI 没接上」的提示条（失败态 + 重试）
 *
 * 🚨 2026-09-15 事故红线：失败/兜底文案**绝不能**写进消息数组（`messages` / `chatMessages`）
 * 否则它会以「小愈/角色说过的话」显示、落盘、并回灌给模型当上下文。
 * 所以失败一律用这个**系统提示条**呈现：不是气泡、不进会话、只负责说明 + 给一个重试按钮。
 *
 * 聊一聊（ChatPage）与剧情演绎（RoleplayPage）共用，避免两套 UI 再各自漂移。
 */

import { useId, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { getLang } from '../i18n';

const noticeCopy = {
  'zh-CN': { collapse: '收起提示', reopen: '查看回复问题' },
  'zh-TW': { collapse: '收起提示', reopen: '查看回覆問題' },
  en: { collapse: 'Collapse notice', reopen: 'View reply issue' },
};

interface Props {
  /** 埋点/自动化测试用的稳定标识（如 rp-send-failed / chat-send-failed） */
  testId: string;
  /** 失败原因码，渲染到 data-code 上便于排查与断言 */
  code?: string;
  /** 已本地化的提示文案（服务端可读错误优先，其次 i18n 的 sendFailedNotice） */
  text: string;
  /** 已本地化的重试按钮文案 */
  retryLabel: string;
  onRetry: () => void;
  className?: string;
}

export default function SendFailedNotice(props: Props) {
  return <FailureDetails key={JSON.stringify([props.code, props.text])} {...props} />;
}

function FailureDetails({ testId, code, text, retryLabel, onRetry, className }: Props) {
  const [expanded, setExpanded] = useState(true);
  const detailsId = useId();
  const copy = noticeCopy[getLang()];
  return (
    <div
      data-testid={testId}
      data-code={code || ''}
      className={'flex w-full min-w-0 items-start gap-1 ' + (expanded ? 'rounded-xl border border-clay-border bg-clay-surface pl-3 text-ink ' : '') + (className || '')}
    >
      <div id={detailsId} hidden={!expanded} className="min-w-0 flex-1 py-2">
        <p role="alert" className="break-words text-[13px] leading-relaxed">{text}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 min-h-9 rounded-lg bg-primary-strong px-3 text-xs font-medium text-white focus-visible:outline-2"
        >
          {retryLabel}
        </button>
      </div>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={detailsId}
        aria-label={expanded ? copy.collapse : copy.reopen}
        onClick={() => setExpanded(value => !value)}
        className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-xs text-ink-soft focus-visible:outline-2"
      >
        {expanded ? <X size={16} aria-hidden="true" /> : <><ChevronDown size={15} aria-hidden="true" />{copy.reopen}</>}
      </button>
    </div>
  );
}

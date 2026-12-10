import { conversationArchive, type ArchiveInfo } from '../storage/conversationArchive.js';
import { archiveTurnRange } from './archiveTurnRange.js';
import { sourceDigest, summaryStillCurrent, validSummary, type VerifiedConversationSummary } from './conversationSummaryCoverage.js';

/** A suffix write records its earliest position, not every changed message.
 * Metadata updates and restored branches can therefore intersect an unchanged
 * chapter. Recheck its complete original source before discarding coverage.
 * Never renew by age alone, copy revisions, or mutate the saved chapter. */
export function archivedSummaryStillCurrent(summary: VerifiedConversationSummary, scope: string,
  info: ArchiveInfo = conversationArchive.info(scope), offset = 0): boolean {
  if (!validSummary(summary) || summary.archiveScope !== scope || summary.sourceRevision > info.revision
    || summary.sourceEndMessage > info.count) return false;
  if (summaryStillCurrent(summary, scope, info)) return true;
  // Both bounded-log expiry and intersecting suffix writes need exact proof.
  // A real content change fails the digest even when message counts match.
  const from = summary.from - offset, to = summary.to - offset;
  if (from < 1) return false;
  try {
    const range = archiveTurnRange(scope, from, to, info.count);
    return range.info.revision === info.revision && range.complete
      && (summary.sourceStartMessage === undefined || range.fromMessage === summary.sourceStartMessage)
      && range.toMessage === summary.sourceEndMessage
      && range.messages.filter(m => m.role === 'user').length === to - from + 1
      && sourceDigest(range.messages) === summary.sourceHash;
  } catch { return false; } // Unreadable evidence is never proof of coverage.
}

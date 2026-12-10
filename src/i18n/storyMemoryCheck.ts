// Retired Story notices. Keep both shipped versions for exact-match archive filtering.
export const storyMemoryCheckNotice = {
  'zh-CN': '这版回复和剧情前文的核对未完成，草稿未发出。重新生成会用原消息再写一版，并重新核对。',
  'zh-TW': '這版回覆還沒和先前的劇情核對完，草稿尚未送出。重新產生會用原訊息再寫一版，並重新核對。',
  en: 'The check against earlier scenes didn’t finish, so the draft wasn’t sent. Regenerating writes and checks a new reply to the same message.',
} as const;

export const legacyStoryMemoryCheckNotice = {
  'zh-CN': '这次没能核对完剧情记忆。请重试刚才的消息。',
  'zh-TW': '這次沒能核對完劇情記憶。請重試剛才的訊息。',
  en: 'The story memory check couldn’t finish. Try your last message again.',
} as const;

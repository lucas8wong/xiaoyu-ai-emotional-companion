# Custom character descriptions in Small WeChat

With descriptions enabled, private chats prioritize explicit instructions for the character's own gestures, expressions and inner thoughts. A character can show a reaction when it fits the scene and still end each reply with an unspoken thought. Turning descriptions off takes precedence. Unsupported styling falls back to plain text with parentheses or line breaks. Safety rules and the player's control of their own actions remain in force.

The [source patch](chat-descriptions.patch) targets an offline, LF-normalized copy of the production source immediately before this update. Public main uses an earlier source tree. Check the matching copy before applying the patch.

```sh
git apply --check --whitespace=error /path/to/chat-descriptions.patch
git apply --whitespace=error /path/to/chat-descriptions.patch
node scripts/run-tests.mjs tsx --test test/unit/chatDescriptionPolicy.test.ts test/unit/chatDescriptionPrompt.test.ts
npm run test:cache
```

The tests use fictional characters and temporary stores. No data migration or extra generation call is required.

<a id="zh"></a>

# 小微信自建角色描写

私聊开启描写后，优先遵循自建角色对自身动作、神态和内心活动的明确要求。角色可以按情境写动作，同时在每轮回复末尾写出没说出口的想法。关闭开关后以关闭为准。不支持的样式用纯文本括号或换行保留内容。安全规则不变，角色不会被授权代替玩家行动。

[源码补丁](chat-descriptions.patch)适用于此次更新前、换行统一为 LF 的生产源码。公开主分支的源码版本较早。请在匹配的离线副本上执行上方检查、应用和测试命令。测试使用虚构角色和临时存储，无需迁移数据或额外调用模型。

---
title: "可能最后日活只有我一个：我和 Muse 做了一个打卡小程序"
description: "接触 Muse 之后，我真切感受到它能快速落地脑海里零散的想法。于是让它协助开发一款生活任务打卡小程序，看看它的上限在哪里。这篇记录一下我为什么做它，以及里面放了哪些想法。"
pubDate: 2026-12-18
updatedDate: 2026-12-18
category: "项目记录"
tags:
  - 微信小程序
  - 独立开发
  - Muse
  - 打卡
cover: "/images/covers/redefine-checkin.svg"
coverAlt: "深空黑底上发光的地球与星环，下方写着重新定义打卡"
featured: false
draft: false
---

接触 Muse 之后，我真切感受到它能快速落地脑海里零散的想法。于是打算做一次尝试：让它协助开发小程序，看看它的上限在哪里。

最初我只给出模糊构想，它产出的参考方案超出预期。顺着这个样板反复打磨，慢慢成型了这款「重新定义・打卡记录」。

根源其实就是人的惰性：赖床、熬夜，只靠口号很难改掉坏习惯。我想做一个带有温和约束力、有仪式感的工具，帮自己慢慢调整状态。当然，一个软件无法直接改变人，但开始行动的那一刻，改变就已经发生。

我也在微信小程序里看过同类产品，大多只有几百、上千的用户体量。这款小程序大概率前景有限，到最后，日活或许只有我自己。可这并不重要，很多创作本就不需要面向大众，自己需要、自己喜欢，就足够。

首页带星环的星球设计，是我最中意的亮点。每日任务对应星环上的小球，点击即可打卡；完成一项，星环点亮一段，全部完成，整片星环都会亮起。副标题定为：坚持下去，你总会看见属于你的星空。

<img src="/images/posts/redefine-checkin/today.svg" alt="小程序今日页：地球与星环，今日任务排在星环节点上" style="max-width:360px;width:100%;display:block;margin:1.5rem auto;border-radius:16px" />

目标分为三层：长期目标、短期目标、今日任务。每日任务依附于目标之下，不再是孤立待办，能清楚看见每件事前进的方向。同时设置数量上限：长期最多 5 个，短期最多 10 个，避免目标堆砌、难以落地。

打卡可以获得 XP，积累 XP 晋升段位，一共八阶，从「初始者」到「巅峰者」。段位只升不降，我不喜欢断签清零的机制 —— 一次中断就全盘归零，很容易让人直接放弃。

<img src="/images/posts/redefine-checkin/achievements.svg" alt="小程序成就页：八个段位徽章，从初始者到巅峰者" style="max-width:360px;width:100%;display:block;margin:1.5rem auto;border-radius:16px" />

还有「心愿阁」：把想要达成的心愿封入信封，标注所需 XP。靠打卡攒够经验，就能拆封兑现，给枯燥的坚持一个看得见的期待，而不只是冰冷的数字增长。

<img src="/images/posts/redefine-checkin/wishes.svg" alt="小程序心愿阁：心愿信封与已实现归档" style="max-width:360px;width:100%;display:block;margin:1.5rem auto;border-radius:16px" />

小程序提供深空黑、干净白两套主题：深色营造星空氛围，白色是简约清爽的实验室风格，可以自由切换。配套还有签到、数据统计、周报、打卡提醒，拆封心愿的时候，还能生成专属星空海报。

<img src="/images/posts/redefine-checkin/data.svg" alt="小程序数据页：连续打卡、本周周报与长期目标进度" style="max-width:360px;width:100%;display:block;margin:1.5rem auto;border-radius:16px" />

从初稿到成品，迭代了很多轮，打磨并不顺利。不少问题在模拟器里看不出异样，到真机上才暴露出来：首页滑动卡顿、点击反馈迟缓，最后更换星环渲染方案才修复；还有页面点击失效的隐性 bug，排查许久才定位。

最后也是花了不少精力，这款小程序也终于到了要上架的时候，希望审核不要被驳回！！！

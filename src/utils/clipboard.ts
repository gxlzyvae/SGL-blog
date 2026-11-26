/**
 * 复制文本到剪贴板
 * ---------------------------------------------------------------
 * 优先使用 Clipboard API；在非安全上下文或旧浏览器里退回到 execCommand。
 * 返回是否成功，调用方据此决定提示文案。
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 权限被拒绝或非安全上下文：继续尝试兜底方案
  }

  try {
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '-1000px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();

    // execCommand 已废弃，但它是非安全上下文下唯一可用的兜底方案
    const command = document as unknown as { execCommand?: (name: string) => boolean };
    const ok = command.execCommand?.('copy') ?? false;
    helper.remove();
    return ok;
  } catch {
    return false;
  }
}

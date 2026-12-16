/* =========================================================
   正美官网 · 网站信息配置
   =========================================================
   上线前只需要改这个文件里的 XXX，保存后刷新页面即可。
    每个字段的详细说明见同级的「正美官网上线前必改清单.md」。
   ========================================================= */

window.SITE_CONFIG = {
  /* ---------- 联系信息（必改） ---------- */
  companyZh: "XXX 有限公司",
  companyEn: "XXX Co., Ltd.",
  phone: "XXX-XXXX-XXXX",          // 例：0551-8888-8888 或 138-0000-0000
  wechat: "XXX",                   // 微信号 / 企业微信
  email: "XXX@XXX.com",
  addressZh: "安徽省 XXX 市 XXX 区 XXX 路 XXX 号",
  addressEn: "XXX Road, XXX District, XXX City, Anhui, China",
  hoursZh: "周一至周六 8:00–18:00",
  hoursEn: "Mon–Sat, 8:00–18:00",

  /* ---------- 微信二维码 ---------- */
  // 把您的二维码图片放到 assets/img/ 目录（例如 wechat-qr.png），
  // 然后把下面这一行改成 "assets/img/wechat-qr.png"。
  qr: "assets/img/wechat-qr-placeholder.svg",

  /* ---------- 工厂数据（建议填写，当前为占位） ---------- */
  stats: {
    founded: "XXXX",               // 建厂年份，例：2015
    area: "XXXX",                  // 厂房面积，例：8000
    staff: "XX",                   // 团队人数，例：60
    capacity: "XXX"                // 年产能，例：300（台/年）
  },

  /* ---------- 在线留言 ---------- */
  // formMode 说明：
  //   "auto"     ：默认。部署到 Netlify（包括以后绑定的自定义域名）会自动用
  //                Netlify 表单收留言；如果填了 formEndpoint，则优先提交到该地址。
  //                部署在其他平台且没填接口时，自动改为“复制留言 + 打开微信二维码”，不会丢单。
  //   "netlify"  ：只用 Netlify 表单，失败时直接提示失败（不启用复制兜底）。
  //   "endpoint" ：强制把留言 POST 到 formEndpoint（JSON）。
  // formEndpoint 示例（免费，需要先按 FormSubmit 提示激活一次邮箱）：
  //   "https://formsubmit.co/ajax/你的邮箱"
  formMode: "auto",
  formEndpoint: "",

  /* ---------- 备案号（使用国内服务器/域名后填写） ---------- */
  icp: "",                           // 例：皖ICP备2026XXXXXX号

  /* ---------- 网站域名（可选，上线后填写，用于生成分享链接） ---------- */
  siteUrl: ""
};

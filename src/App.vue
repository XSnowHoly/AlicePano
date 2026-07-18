<template><main class="app-shell"><header><img class="app-logo" src="/icon.png" alt="爱丽丝全景图工具图标" /><div><span>ALICE PANORAMA</span><h1>爱丽丝全景图工具</h1><p>本地 360° 全景预览与宫格导出</p></div><a class="product-link" href="https://my.feishu.cn/wiki/ZDorwp1MBim5y6kKt3vcl1jdnSe?from=from_copylink" @click.prevent="desktop.openExternal('https://my.feishu.cn/wiki/ZDorwp1MBim5y6kKt3vcl1jdnSe?from=from_copylink')">了解爱丽丝 AI 工具箱 →</a></header><section class="product-note"><strong>这是爱丽丝 AI 工具箱的一项实用功能，个人用户可免费使用。</strong><span>如果你觉得好用，欢迎了解功能更完整的「爱丽丝 AI 工具箱」。</span><a href="https://my.feishu.cn/wiki/ZDorwp1MBim5y6kKt3vcl1jdnSe?from=from_copylink" @click.prevent="desktop.openExternal('https://my.feishu.cn/wiki/ZDorwp1MBim5y6kKt3vcl1jdnSe?from=from_copylink')">了解爱丽丝 AI 工具箱 →</a></section><PanoramaPreviewPanel /></main></template>
<script setup>
import PanoramaPreviewPanel from "./components/PanoramaPreviewPanel.vue";
import { desktop } from "./platform/desktop.js";
</script>

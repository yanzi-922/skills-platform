<template>
    <div id="shell">
        <img style="width: 100%;height: 100%" src="../../assets/images/portrait.png"/>
        <App></App>
    </div>
</template>
<script>
    import "../../lib/meta";

    export default {
        components: {
            App: () => import("./app.vue") //异步引用

        },
        data: function () {
            return {};
        },
        created() {
            // console.log("")
        }
    };
</script>

<style lang="postcss">
    @import "../../styles/variable.pcss";

    html {
        font-size: 50px;
        -webkit-text-size-adjust: none;
        height: 100%;
    }

    body {
        min-height: 100%;
        font-family: "苹方", "San Francisco", "黑体", "Helvetica Neue", Helvetica, Arial, sans-serif;
        font-size: .28rem;
        color: #000;
        background: var(--base-bg-color);

    }

    html, body, header, footer, a, select, section, div, p, span, img, input, textarea, li, ul, dl, dt, dd, table, th, tr, td, h1, h2, h3, h4, h5, h6 {
        margin: 0;
        padding: 0;
        -webkit-tap-highlight-color: rgba(255, 0, 0, 0);
        border: none;
        outline: none;
        -webkit-touch-callout: none
    }
</style>

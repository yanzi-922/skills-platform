<template>
    <div id="root">
        <popup :show="showDemo" @close-action="closeDemo(false)" width="630px" height="388px">
            <div class="popup-demo">
                <p class="slogan">Hi,很高兴认识你！</p>
            </div>
        </popup>
    </div>
</template>
<script>
    import dao from "../../dao";
    import Popup from "../../components/common/popup"

    export default {
        components: {
            Popup
        },
        data() {
            return {
                showDemo: true,
            };
        },
        methods: {
            closeDemo() {
                this.showDemo = false;
            }
        },
        created() {
        },
        mounted() {
            // dao.getProfile({username:'MOMO'}, (resp) => {
            //     this.slogan = resp.data.name;
            // })
        }
    };
</script>
<style lang="postcss">
    .popup-demo {
        width: 100%;
        height: 100%;
        background-color: #FFFFFF;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .slogan{
        color: #000000;
        font-size: 40px;
    }
</style>


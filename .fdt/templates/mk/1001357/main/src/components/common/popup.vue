<template>
    <div :class="['modal-popup',pos]" v-if="wrapperVisible">
        <transition :name="animation">
            <div ref='content' class="modal-popup-content" :style="'width:'+width+';height:'+height" v-if="visible && showSlot">
              <div v-if='showCloseBtn' class="close-btn btn" @click="closeAction">
               <svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg"
                         xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" viewBox="0 0 212.982 212.982"
                         style="enable-background:new 0 0 212.982 212.982;" xml:space="preserve">
                    <g id="Close" :fill="closeBtnColor">
	                    <path style="fill-rule:evenodd;clip-rule:evenodd;" d="M131.804,106.491l75.936-75.936c6.99-6.99,6.99-18.323,0-25.312
	                    	c-6.99-6.99-18.322-6.99-25.312,0l-75.937,75.937L30.554,5.242c-6.99-6.99-18.322-6.99-25.312,0c-6.989,6.99-6.989,18.323,0,25.312
	                    	l75.937,75.936L5.242,182.427c-6.989,6.99-6.989,18.323,0,25.312c6.99,6.99,18.322,6.99,25.312,0l75.937-75.937l75.937,75.937
	                    	c6.989,6.99,18.322,6.99,25.312,0c6.99-6.99,6.99-18.322,0-25.312L131.804,106.491z"/>
                    </g>
                </svg>
              </div>
                <slot></slot>
            </div>
        </transition>
        <transition name="popup-fade">
            <div class="modal-mask" v-if="showModal&&visible" @click="closeAction" @touchmove.stop.prevent></div>
        </transition>
    </div>
</template>

<script>
    const {lock, unlock} = require('../../../static/utils/bodyScrollLock.es6.js');

    export default {
        props: {
            show: {
                type: Boolean,
                default:false,
            } ,
            pos: {
                type: String,
                default: 'middle'
            },
            width: {
                type: String,
                default: '660px'
            },
            height: {
                type: String,
                default: '90vh'
            },
            animation: {
                type: String,
                default: "popup-fade"

            },

            /*是否显示关闭按钮*/
            showCloseBtn: {
                type: Boolean,
                default: true,
            },
            /*是否显示半透明蒙层*/
            showModal: {
                type: Boolean,
                default: true,
            },
            closeBtnColor: {
                type: String,
                default: '#cecbcc'
            }
        },
        data() {
            return {
                visible: false,
                wrapperVisible: false,
                showSlot: false
            }
        },
        created(){
            if(this.show){
                this.handleOpen();
            }
        },
        watch: {
            show(value) {
                if (value) {
                    this.handleOpen();
                } else {
                    this.handleClose();
                }
            },
        },
        methods: {
            closeAction() {
                this.$emit('close-action');
            },
            handleClose() {
                /*取消背景滑动屏蔽*/
                unlock(this.$refs.content)
                const scrollable = this.$refs.content.querySelector('.scrollable');
                scrollable && unlock(scrollable)
                /*向上发出关闭通知*/
                this.$emit('before-close');
                this.showSlot = false
                this.visible = false;
                setTimeout(() => {
                    this.wrapperVisible = false
                }, 300);

            },
            handleOpen() {
                this.wrapperVisible = true;
                this.$nextTick(() => {
                    this.visible = true
                });
                this.$nextTick(() => {
                    this.showSlot = true
                });
                /*启动背景滑动屏蔽*/
                setTimeout(() => {
                    const scrollable = this.$refs.content.querySelector('.scrollable');
                    if (scrollable) {
                        lock(scrollable);
                    } else {
                        console.warn('mkv', '如弹窗内有需要滚动的元素，请添加scrollable到该元素的class里 ：）');
                    }
                    lock(this.$refs.content);

                }, 200);
            }

        }
    }

</script>
<style lang="postcss" scoped>
    .modal-popup {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        overflow: hidden;
        display: flex;
        z-index: 1000;
        &.top {
            justify-content: center;
            align-items: flex-start;
        }

        &.left {
            justify-content: flex-start;
            align-items: center;
        }

        &.right {
            justify-content: flex-end;
            align-items: center;
        }

        &.bottom {
            justify-content: center;
            align-items: flex-end;
        }

        &.middle {
            justify-content: center;
            align-items: center;
        }
    }

    .modal-popup-content {
        position: relative;
        overflow: hidden;
        z-index: 99;
        margin-top:30px;
    }

    .modal-mask {
        position: absolute;
        top: 0;
        left: 0;
        background-color: rgba(0, 0, 0, 0.6);
        width: 100%;
        height: 100%;
    }

    .close-btn {
        position: absolute;
        right: 25px;
        top:25px;
        z-index: 1;
        width:33px;
        height: 34px;
    }

    /*默认的fade动效*/

    .popup-fade-enter-active {
        animation: popup-fade-in 0.3s;
        transition: all 0.3s;
    }

    .popup-fade-leave-active {
        animation: popup-fade-out 0.3s;
        transition: all 0.3s;
    }
    .popup-up-enter-active {
        animation: popup-up-in 0.3s;
        transition: all 0.3s;
    }
    .popup-up-leave-active {
        animation: popup-up-out 0.3s;
        transition: all 0.3s;
    }
    @keyframes popup-fade-in {
        0% {
            opacity: 0;
        }
        100% {
            opacity: 1;
        }
    }
    @keyframes popup-fade-out {
        0% {
            opacity: 1;
        }
        100% {
            opacity: 0;
        }
    }

    @keyframes popup-up-in {
        0% {
            transform: translate3d(0,100%,0);
        }
        100% {
            transform: translate3d(0,0,0);
        }
    }
    @keyframes popup-up-out {
        0% {
            transform: translate3d(0,0,0);
        }
        100% {
            transform: translate3d(0,100%,0);
        }
    }

</style>

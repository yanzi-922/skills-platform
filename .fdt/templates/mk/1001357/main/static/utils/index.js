export function escaped(str) {
    if (str) {
        return str.replace(/&amp;/g, "&")
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&nbsp;/g, " ")
            .replace(/&#039;/g, "'")
            .replace(/&quot;/g, "\"")
            .replace(/<br>/g, "\n");
    }
    return '';
}

export function getUrlParameter(sParam) {
    const sPageURL = window.location.search.substring(1),
        sURLVariables = sPageURL.split('&')
    let sParameterName;

    for (let i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i].split('=');

        if (sParameterName[0] === sParam) {
            return sParameterName[1] === undefined ? true : decodeURIComponent(sParameterName[1]);
        }
    }
}

export function closest(el, attrName) {
    while (el && el !== document.body) {
        if (el.getAttribute(attrName) !== null) {
            return true
        }
        el = el.parentNode
    }
    return false
}

// 判断是否支持sticky
export const isSupportSticky = () => {
    let support = false;
    const ele = document.createElement('div');
    ele.style.position = 'sticky';
    support = ele.style.position === 'sticky';
    if (support) {
        return true;
    }
    // 兼容iphone
    ele.style.position = '-webkit-sticky';
    return ele.style.position === '-webkit-sticky';
};

// iphone判断——通过分辨率
export const iphoneAdapter = () => {
    const ua = navigator.userAgent;
    const iphone = ua.match(/(iPhone\sOS)\s([\d_]+)/); // 匹配 iphone
    const type = {};

    /* eslint-disable */
    // iphonex、iphonexs
    type.isIPhoneX_or_XS = (iphone && window.devicePixelRatio && window.devicePixelRatio === 3 && window.screen.width === 375 && window.screen.height === 812);
    //iphonexs max
    type.isIPhoneXSmax = (iphone && window.devicePixelRatio && window.devicePixelRatio === 3 && window.screen.width === 414 && window.screen.height === 896);
    //iphone xr
    type.isIPhoneXR = (iphone && window.devicePixelRatio && window.devicePixelRatio === 2 && window.screen.width === 414 && window.screen.height === 896);
    /* eslint-enable */

    let match = false; // 检测是否匹配中
    Object.keys(type).forEach((key) => {
        if (type[key]) {
            match = true;
        }
    });

    // type存储具体机型，match存储检测情况
    return {
        type,
        match
    };
}

// iphone判断——通过ua
export const iphoneAdapterByUA = () => {
    const ua = window.navigator.userAgent;
    if (/iphone/i.test(ua)) {
        const versions = /\(iPhone(\d+),(\d+);/.exec(ua) || ['', '0', '0'];
        const ipxver = `${versions[1] || '0'}.${versions[2] || '0'}`;
        if (ipxver >= 10.3) {
            window.DEVICE_OS = 'iosx';
            window.DEVICE_IS_IPHONEX = true;
            document.documentElement.setAttribute('tag-iphonex', 'true');
        } else {
            window.DEVICE_OS = 'ios';
            window.DEVICE_IS_IPHONEX = false;
            document.documentElement.setAttribute('tag-iphone', 'true');
        }
    } else {
        window.DEVICE_OS = 'adr';
    }
};

/**
 * 获取url参数
 */
export function getQueryLink() {
    let query = {};
    location.search.substring(1).split('&').forEach(function(param) {
        query[param.split('=')[0]] = param.split('=')[1];
    });
    return query;
}
/**
 * 阻止双击放大
 */
export function dubbleClick() {
    window.onload = function() { // 阻止双击放大 
        var lastTouchEnd = 0;
        document.addEventListener('touchstart', function(event) {
            if (event.touches.length > 1) {
                event.preventDefault();
            }
        });
        document.addEventListener('touchend', function(event) {
            var now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                event.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }
}
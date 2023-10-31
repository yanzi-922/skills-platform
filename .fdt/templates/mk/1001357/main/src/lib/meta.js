(function () {
    function _scale(zoom) {
        const meta = document.createElement('meta');
        meta.name = 'viewport';
        meta.content = `width=750, initial-scale=${zoom}, minimum-scale=${zoom}, maximum-scale=${zoom}`;
        document.getElementsByTagName('head')[0].appendChild(meta);
    }
    _scale(window.screen.width / 750);

}());


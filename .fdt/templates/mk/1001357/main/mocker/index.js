const proxy = {
    'POST /api/user': (req, res) => {
        return res.json({
            "ec": 0,
            "em": "success",
            "data": {name: 111}
        });
    },
}
module.exports = proxy;

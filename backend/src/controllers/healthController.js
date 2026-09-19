const healthCheck = (req, res) => {
    res.status(200).json({
        success: true,
        message: "KhelaHobe backend is running"
    });
};

export default healthCheck;
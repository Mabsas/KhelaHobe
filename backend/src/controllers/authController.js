
const registerUser = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Registration route reached successfully",
    receivedData: req.body
  });
};

export default registerUser;
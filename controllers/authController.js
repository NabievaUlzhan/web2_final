const bcrypt = require("bcrypt")
const User = require("../models/User")

exports.register = async (req, res) => {
  try {
    const { email, username, password, confirmPassword } = req.body

    if (!email || !username || !password || !confirmPassword) {
      return res.status(400).json({ message: "Missing fields" })
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" })
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() })
    if (existing) {
      return res.status(409).json({ message: "User already exists" })
    }

    const passwordHash = await bcrypt.hash(password, 10)

    const user = await User.create({
      email: email.toLowerCase().trim(),
      username: username.trim(),
      passwordHash,
    })

    req.session.userId = user._id

    return res.status(201).json({ message: "Registered", userId: user._id })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: "Server error" })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: "Missing fields" })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials" })
    }

    req.session.userId = user._id;
    return res.json({ message: "Login successful" })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: "Server error" })
  }
}

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("sessionId")
    res.json({ message: "Logged out" })
  })
}


exports.me = async (req, res) => {
  if (!req.session.userId) {
    return res.json({ authenticated: false });
  }

  const user = await User.findById(req.session.userId).select("username role");

  if (!user) {
    return res.json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    username: user.username,
    role: user.role,
  });
};

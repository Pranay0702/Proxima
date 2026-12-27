import User from '../model/user.model.js';
import bcrypt from 'bcryptjs';
import JWT from 'jsonwebtoken';
import { isDuplicateKeyError } from '../utils/format.js';

const isText = (value) => typeof value === 'string' && value.trim() !== '';

export async function register(req, res) {
  const { username, email, password, location, jobTitle, description } = req.body ?? {};
  if (!isText(username) || !isText(email) || !isText(password)) {
    return res.status(400).json({ message: 'Username, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (await User.exists({ username: username.trim() })) {
    return res.status(400).json({ message: 'Username already taken' });
  }
  if (await User.exists({ email: email.trim() })) {
    return res.status(400).json({ message: 'Email already exists' });
  }

  try {
    await User.create({
      username: username.trim(),
      email: email.trim(),
      password: await bcrypt.hash(password, 10),
      location,
      jobTitle,
      description,
    });
  } catch (e) {
    if (isDuplicateKeyError(e)) return res.status(400).json({ message: 'Username or email already taken' });
    throw e;
  }
  res.status(201).json({ message: 'User successfully registered' });
}

export async function login(req, res) {
  const { username, password, rememberMe } = req.body ?? {};
  // Requiring strings also blocks query objects such as {"$ne": null}.
  if (!isText(username) || !isText(password)) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const name = username.trim();
  const user = await User.findOne({ $or: [{ username: name }, { email: name }] });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: 'Incorrect username or password' });
  }

  const token = JWT.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: rememberMe === true ? '30d' : '1d' });
  res.json({
    message: 'Login successful',
    token,
    user: { _id: user._id, username: user.username, email: user.email },
  });
}

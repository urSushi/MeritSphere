import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../db.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { logActivity } from '../services/auditService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'meritsphere_super_secret_jwt_key_2026_se_lab';

function generateToken(user: { id: string; email: string; role: string; name: string }) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, role = 'STUDENT', organizationName } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long' });
    }

    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      return res.status(400).json({
        error: 'Password must include uppercase, lowercase, a number, and a special character'
      });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: role.toUpperCase()
      }
    });

    if (user.role === 'STUDENT') {
      await prisma.studentProfile.create({
        data: {
          userId: user.id,
          fieldOfStudy: req.body.fieldOfStudy || 'Computer Science',
          educationLevel: req.body.educationLevel || 'Undergraduate',
          gpa: typeof req.body.gpa === 'number' ? req.body.gpa : (parseFloat(req.body.gpa) || 2.0),
          completionPercentage: 50
        }
      });
    } else if (user.role === 'PROVIDER') {
      await prisma.providerProfile.create({
        data: {
          userId: user.id,
          organizationName: organizationName || `${name} Foundation`,
          email: user.email,
          type: req.body.type || 'Foundation',
          isVerified: false
        }
      });
    }

    await logActivity(prisma, user.id, 'USER_REGISTER', 'USER', `Registered as ${user.role}`, user.id);

    const token = generateToken(user);
    return res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error: any) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Failed to register account' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        studentProfile: true,
        providerProfile: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    await logActivity(prisma, user.id, 'USER_LOGIN', 'USER', 'Logged in successfully', user.id);

    const token = generateToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentProfile,
        providerProfile: user.providerProfile
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Failed to login' });
  }
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        studentProfile: true,
        providerProfile: true,
        _count: {
          select: {
            applications: true,
            documents: true,
            savedScholarships: true,
            achievements: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const unreadNotifications = await prisma.notification.count({
      where: { userId: user.id, isRead: false }
    });

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      studentProfile: user.studentProfile,
      providerProfile: user.providerProfile,
      stats: user._count,
      unreadNotifications
    });
  } catch (error: any) {
    console.error('Get user error:', error);
    return res.status(500).json({ error: 'Failed to fetch user' });
  }
}

export async function loginAsDemo(req: Request, res: Response) {
  try {
    const { role = 'STUDENT' } = req.body;
    const targetRole = role.toUpperCase();
    let email = 'alex@meritsphere.edu';
    let fallbackEmail = 'student@meritsphere.edu';

    if (targetRole === 'PROVIDER') {
      email = 'daad@provider.de';
      fallbackEmail = 'provider@daad.de';
    } else if (targetRole === 'ADMIN') {
      email = 'admin@meritsphere.edu';
      fallbackEmail = 'admin@meritsphere.edu';
    }

    let user = await prisma.user.findUnique({
      where: { email },
      include: {
        studentProfile: true,
        providerProfile: true
      }
    });

    if (!user && fallbackEmail !== email) {
      user = await prisma.user.findUnique({
        where: { email: fallbackEmail },
        include: {
          studentProfile: true,
          providerProfile: true
        }
      });
    }

    if (!user) {
      user = await prisma.user.findFirst({
        where: { role: targetRole },
        include: {
          studentProfile: true,
          providerProfile: true
        }
      });
    }

    if (!user) {
      return res.status(404).json({ error: `Demo account for ${role} not found. Please run seed.` });
    }

    const token = generateToken(user);
    await logActivity(prisma, user.id, 'DEMO_LOGIN', 'USER', `Demo sign-in as ${user.role}`);

    return res.json({
      message: `Logged in as demo ${user.role}`,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentProfile: user.studentProfile,
        providerProfile: user.providerProfile
      }
    });
  } catch (error: any) {
    console.error('Demo login error:', error);
    return res.status(500).json({ error: 'Failed to authenticate demo user' });
  }
}
